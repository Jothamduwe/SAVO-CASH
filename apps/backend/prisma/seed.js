"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt_1 = __importDefault(require("bcrypt"));
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    const passwordHash = await bcrypt_1.default.hash("Password123!", 10);
    const [admin, officer, borrower] = await Promise.all([
        prisma.user.upsert({
            where: { email: "admin@savocash.com" },
            update: {},
            create: {
                fullName: "Admin User",
                email: "admin@savocash.com",
                phone: "+256700000001",
                nationalId: "CM0000000001",
                passwordHash,
                role: "ADMIN",
                trustScore: 90,
            },
        }),
        prisma.user.upsert({
            where: { email: "officer@savocash.com" },
            update: {},
            create: {
                fullName: "Loan Officer",
                email: "officer@savocash.com",
                phone: "+256700000002",
                nationalId: "CM0000000002",
                passwordHash,
                role: "LOAN_OFFICER",
                trustScore: 82,
            },
        }),
        prisma.user.upsert({
            where: { email: "borrower@savocash.com" },
            update: {},
            create: {
                fullName: "Primary Borrower",
                email: "borrower@savocash.com",
                phone: "+256700000003",
                nationalId: "CM0000000003",
                passwordHash,
                role: "BORROWER",
                trustScore: 74,
            },
        }),
    ]);
    const pkg = await prisma.loanPackage.upsert({
        where: { id: "starter-package" },
        update: {},
        create: {
            id: "starter-package",
            name: "School Fees Flex",
            productType: "SCHOOL_FEES",
            minAmount: 100000,
            maxAmount: 5000000,
            interestRate: 15,
            durationMonths: 12,
        },
    });
    await prisma.loan.create({
        data: {
            borrowerId: borrower.id,
            approverId: officer.id,
            loanPackageId: pkg.id,
            principal: 2500000,
            interestRate: 15,
            tenureMonths: 12,
            emiAmount: 225667,
            totalPayable: 2708000,
            status: "ACTIVE",
            riskIndicator: "MEDIUM",
            productType: "SCHOOL_FEES",
            currency: "UGX",
            mobileMoneyRef: "MTN-REF-001",
        },
    });
    await prisma.notification.create({
        data: {
            userId: admin.id,
            title: "System Ready",
            message: "SAVO CASH fintech seed complete",
            type: "ANNOUNCEMENT",
            channel: "IN_APP",
            deliveredAt: new Date(),
            status: "DELIVERED",
        },
    });
    await prisma.activityLog.createMany({
        data: [
            { userId: admin.id, activity: "SEED_COMPLETED", entityType: "SYSTEM" },
            { userId: officer.id, activity: "BORROWER_VERIFICATION_QUEUE_REVIEWED", entityType: "WORKFLOW" },
            { userId: borrower.id, activity: "LOAN_APPLICATION_TRACKED", entityType: "LOAN" },
        ],
    });
}
main().finally(async () => prisma.$disconnect());
