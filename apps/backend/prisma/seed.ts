import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@savocash.com" },
    update: {},
    create: {
      fullName: "SAVO CASH Admin",
      email: "admin@savocash.com",
      phone: "+256700000001",
      nationalId: "CM0000000001",
      passwordHash,
      role: "ADMIN",
      trustScore: 95,
      isPhoneVerified: true,
    },
  });

  await prisma.loanPackage.upsert({
    where: { id: "quick-cash" },
    update: {},
    create: {
      id: "quick-cash",
      name: "Quick Cash",
      productType: "EMERGENCY",
      minAmount: 50000,
      maxAmount: 500000,
      interestRate: 18,
      durationMonths: 3,
    },
  });

  await prisma.notification.create({
    data: {
      userId: admin.id,
      title: "Platform Initialized",
      message: "SAVO CASH is running in admin-only bootstrap mode.",
      type: "ANNOUNCEMENT",
      channel: "IN_APP",
      deliveredAt: new Date(),
      status: "DELIVERED",
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      activity: "ADMIN_BOOTSTRAP_COMPLETE",
      entityType: "SYSTEM",
      metadata: { mode: "ADMIN_ONLY" },
    },
  });
}

main().finally(async () => prisma.$disconnect());
