"use client";

import { api, authedFetch } from "@/lib/api";
import { getSessionUser, getToken } from "@/lib/session";
import {
  Briefcase,
  Calculator,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  FileBadge,
  FileText,
  IdCard,
  Landmark,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

type Step = 1 | 2 | 3 | 4 | 5;

type Draft = {
  fullName: string;
  gender: string;
  dob: string;
  nationalId: string;
  phone: string;
  email: string;
  address: string;
  employmentStatus: string;
  employerName: string;
  jobTitle: string;
  monthlyIncome: number;
  businessType: string;
  incomeSource: string;
  productType: string;
  requestedAmount: number;
  duration: number;
  purpose: string;
};

const DRAFT_KEY = "savo_loan_application_draft_v2";
const PRODUCTS = [
  { value: "EMERGENCY", label: "Emergency Loan", rate: 18, min: 100000, max: 1200000 },
  { value: "SALARY_ADVANCE", label: "Salary Advance", rate: 12, min: 150000, max: 3000000 },
  { value: "SCHOOL_FEES", label: "School Fees Loan", rate: 14, min: 300000, max: 6000000 },
  { value: "SMALL_BUSINESS", label: "Business Booster", rate: 16, min: 500000, max: 8000000 },
  { value: "PERSONAL", label: "Quick Cash", rate: 20, min: 50000, max: 900000 },
];

const emptyDraft: Draft = {
  fullName: "",
  gender: "MALE",
  dob: "",
  nationalId: "",
  phone: "+256",
  email: "",
  address: "",
  employmentStatus: "EMPLOYED",
  employerName: "",
  jobTitle: "",
  monthlyIncome: 500000,
  businessType: "",
  incomeSource: "SALARY",
  productType: "EMERGENCY",
  requestedAmount: 500000,
  duration: 6,
  purpose: "",
};

const sectionAnim = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

const formatUGX = (amount: number) =>
  new Intl.NumberFormat("en-UG", { style: "currency", currency: "UGX", maximumFractionDigits: 0 }).format(amount || 0);

const digits = (v: string) => v.replace(/\D/g, "");

function formatUgPhone(raw: string) {
  let d = digits(raw);
  if (d.startsWith("256")) d = d.slice(3);
  if (d.length > 9) d = d.slice(0, 9);
  return `+256${d}`;
}

function formatNationalId(raw: string) {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (clean.length <= 2) return clean;
  return `${clean.slice(0, 2)}-${clean.slice(2, 10)}`;
}

export default function LoansPage() {
  const user = getSessionUser();
  const role = user?.role || "BORROWER";
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [step, setStep] = useState<Step>(1);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [agree, setAgree] = useState(false);
  const [submissionRef, setSubmissionRef] = useState("");
  const [done, setDone] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [nationalIdFile, setNationalIdFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [employmentFile, setEmploymentFile] = useState<File | null>(null);
  const [supportingFile, setSupportingFile] = useState<File | null>(null);

  const selectedProduct = useMemo(() => PRODUCTS.find((p) => p.value === draft.productType) || PRODUCTS[0], [draft.productType]);

  const interestAmount = useMemo(() => (draft.requestedAmount * selectedProduct.rate * draft.duration) / (12 * 100), [draft.requestedAmount, selectedProduct.rate, draft.duration]);
  const totalPayable = useMemo(() => draft.requestedAmount + interestAmount, [draft.requestedAmount, interestAmount]);
  const monthlyInstallment = useMemo(() => (draft.duration ? totalPayable / draft.duration : totalPayable), [draft.duration, totalPayable]);

  const progress = useMemo(() => (done ? 100 : Math.round((step / 5) * 100)), [step, done]);

  const riskIndicator = useMemo(() => {
    let score = 50;
    if (draft.monthlyIncome >= 2000000) score += 18;
    if (draft.employmentStatus === "EMPLOYED") score += 12;
    if (draft.duration <= 6) score += 8;
    if (draft.requestedAmount > draft.monthlyIncome * 6) score -= 20;
    if (draft.requestedAmount > draft.monthlyIncome * 4) score -= 10;
    if (score >= 70) return { label: "LOW RISK", tone: "text-emerald-300" };
    if (score >= 50) return { label: "MEDIUM RISK", tone: "text-amber-300" };
    return { label: "HIGH RISK", tone: "text-rose-300" };
  }, [draft]);

  const eligibility = useMemo(() => {
    const ratio = draft.monthlyIncome ? draft.requestedAmount / draft.monthlyIncome : 99;
    if (ratio <= 3) return "Strong eligibility";
    if (ratio <= 5) return "Moderate eligibility";
    return "Low eligibility";
  }, [draft.monthlyIncome, draft.requestedAmount]);

  const load = async () => {
    const qs = statusFilter !== "ALL" ? `?status=${statusFilter}` : "";
    const r = await authedFetch(`/loans${qs}`);
    setLoans(r.data || []);
  };

  useEffect(() => {
    load().catch(() => setLoans([]));
  }, [statusFilter]);

  useEffect(() => {
    if (role !== "BORROWER") return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) setDraft({ ...emptyDraft, ...JSON.parse(raw) });
    } catch {
      // ignore bad draft
    }
  }, [role]);

  useEffect(() => {
    if (role !== "BORROWER") return;
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft, role]);

  const stepValid = useMemo(() => {
    if (step === 1) return Boolean(draft.fullName && draft.nationalId.length >= 5 && draft.phone.length >= 8 && draft.address);
    if (step === 2) return Boolean(draft.employmentStatus && draft.monthlyIncome > 0 && draft.incomeSource);
    if (step === 3) return Boolean(draft.productType && draft.requestedAmount >= selectedProduct.min && draft.requestedAmount <= selectedProduct.max && draft.duration >= 1 && draft.purpose);
    if (step === 4) return Boolean(nationalIdFile || selfieFile || employmentFile || supportingFile);
    if (step === 5) return agree;
    return false;
  }, [step, draft, selectedProduct.min, selectedProduct.max, nationalIdFile, selfieFile, employmentFile, supportingFile, agree]);

  const nextStep = () => setStep((s) => (s < 5 ? ((s + 1) as Step) : s));
  const prevStep = () => setStep((s) => (s > 1 ? ((s - 1) as Step) : s));

  const uploadDoc = async (file: File) => {
    const fd = new FormData();
    fd.append("document", file);
    await fetch(`${api}/borrowers/${user?.id}/documents`, {
      method: "POST",
      headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : undefined,
      body: fd,
    });
  };

  const submitLoan = async () => {
    if (!stepValid || submitting) return;
    setSubmitting(true);
    setUploadProgress(8);

    try {
      const payload = {
        principal: Number(draft.requestedAmount),
        interestRate: selectedProduct.rate,
        tenureMonths: Number(draft.duration),
        productType: draft.productType,
        purpose: draft.purpose,
        monthlyIncome: draft.monthlyIncome,
        employmentDetails: `${draft.employmentStatus} | ${draft.employerName || "N/A"} | ${draft.jobTitle || "N/A"} | ${draft.businessType || "N/A"}`,
        mobileMoneyRef: `MTN-${Date.now()}`,
      };

      const created = await authedFetch("/loans", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setUploadProgress(35);

      const files = [nationalIdFile, selfieFile, employmentFile, supportingFile].filter(Boolean) as File[];
      for (let i = 0; i < files.length; i += 1) {
        await uploadDoc(files[i]);
        const portion = Math.round(((i + 1) / Math.max(files.length, 1)) * 55);
        setUploadProgress(35 + portion);
      }

      setUploadProgress(100);
      setSubmissionRef(created?.id || `SAVO-${Date.now()}`);
      setDone(true);
      await load();
      localStorage.removeItem(DRAFT_KEY);
    } finally {
      setSubmitting(false);
    }
  };

  const cancelLoan = async (id: string) => {
    await authedFetch(`/loans/${id}/cancel`, { method: "PATCH" });
    await load();
  };

  const updateStatus = async (id: string, status: string) => {
    const note = prompt("Approval/review note:") || "Reviewed by admin";
    await authedFetch(`/loans/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, officerRecommendation: note }),
    });
    await load();
  };

  const borrowerLoans = useMemo(() => (role === "BORROWER" ? loans.filter((l) => l.borrowerId === user?.id) : loans), [loans, role, user?.id]);

  if (role !== "BORROWER") {
    return (
      <div className="space-y-4">
        <div className="glass rounded-2xl p-4">
          <h2 className="text-2xl font-semibold">Loan Application Review Queue</h2>
          <div className="mt-3 flex gap-2">
            <select className="rounded-lg bg-white/10 p-2" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All</option>
              <option value="PENDING">Pending</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="APPROVED">Approved</option>
              <option value="ACTIVE">Active</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        <div className="glass rounded-2xl overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b border-white/10 text-left text-slate-300">
              <tr>
                <th className="p-3">Borrower</th>
                <th className="p-3">Type</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3">Risk</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {borrowerLoans.map((l) => (
                <tr key={l.id} className="border-b border-white/5">
                  <td className="p-3">{l.borrower?.fullName || "Borrower"}</td>
                  <td className="p-3">{l.productType}</td>
                  <td className="p-3">{formatUGX(Number(l.principal))}</td>
                  <td className="p-3">{l.status}</td>
                  <td className="p-3">{l.riskIndicator}</td>
                  <td className="p-3 space-x-2">
                    <button className="rounded bg-emerald-700/60 px-2 py-1" onClick={() => updateStatus(l.id, "APPROVED")}>Approve</button>
                    <button className="rounded bg-amber-700/60 px-2 py-1" onClick={() => updateStatus(l.id, "UNDER_REVIEW")}>Review</button>
                    <button className="rounded bg-rose-700/60 px-2 py-1" onClick={() => updateStatus(l.id, "REJECTED")}>Reject</button>
                  </td>
                </tr>
              ))}
              {!borrowerLoans.length && (
                <tr>
                  <td className="p-4 text-slate-300" colSpan={6}>
                    No loan applications.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <div className="glass rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-200">SAVO CASH</p>
            <h2 className="text-2xl font-semibold">Loan Application</h2>
            <p className="text-sm text-slate-300">Guided onboarding for secure digital lending</p>
          </div>
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-right text-xs">
            <p className="text-emerald-200">Progress</p>
            <p className="text-base font-semibold">{progress}%</p>
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
          <motion.div className="h-full rounded-full bg-emerald-400" animate={{ width: `${progress}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-slate-300">
          <span>Personal</span><span>Employment</span><span>Loan</span><span>Documents</span><span>Review</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div key={`step-${step}`} {...sectionAnim} transition={{ duration: 0.25 }} className="glass rounded-3xl p-4 sm:p-6">
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Step 1: Personal Information</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  <Field icon={<User size={16} />} label="Full Name" value={draft.fullName} onChange={(v) => setDraft((d) => ({ ...d, fullName: v }))} />
                  <Select label="Gender" value={draft.gender} onChange={(v) => setDraft((d) => ({ ...d, gender: v }))} options={["MALE", "FEMALE", "OTHER"]} />
                  <Field icon={<Landmark size={16} />} type="date" label="Date of Birth" value={draft.dob} onChange={(v) => setDraft((d) => ({ ...d, dob: v }))} />
                  <Field icon={<IdCard size={16} />} label="National ID" value={draft.nationalId} onChange={(v) => setDraft((d) => ({ ...d, nationalId: formatNationalId(v) }))} />
                  <Field icon={<Phone size={16} />} label="Phone Number" value={draft.phone} onChange={(v) => setDraft((d) => ({ ...d, phone: formatUgPhone(v) }))} />
                  <Field icon={<Mail size={16} />} label="Email (optional)" value={draft.email} onChange={(v) => setDraft((d) => ({ ...d, email: v }))} />
                  <div className="md:col-span-2">
                    <Field icon={<MapPin size={16} />} label="Physical Address" value={draft.address} onChange={(v) => setDraft((d) => ({ ...d, address: v }))} />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Step 2: Employment & Income</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  <Select label="Employment Status" value={draft.employmentStatus} onChange={(v) => setDraft((d) => ({ ...d, employmentStatus: v }))} options={["EMPLOYED", "SELF_EMPLOYED", "UNEMPLOYED", "STUDENT"]} />
                  <Field icon={<Briefcase size={16} />} label="Employer Name" value={draft.employerName} onChange={(v) => setDraft((d) => ({ ...d, employerName: v }))} />
                  <Field icon={<Briefcase size={16} />} label="Job Title" value={draft.jobTitle} onChange={(v) => setDraft((d) => ({ ...d, jobTitle: v }))} />
                  <Field icon={<CircleDollarSign size={16} />} type="number" label="Monthly Income" value={String(draft.monthlyIncome)} onChange={(v) => setDraft((d) => ({ ...d, monthlyIncome: Number(v || 0) }))} />
                  <Field icon={<Landmark size={16} />} label="Business Type" value={draft.businessType} onChange={(v) => setDraft((d) => ({ ...d, businessType: v }))} />
                  <Select label="Source of Income" value={draft.incomeSource} onChange={(v) => setDraft((d) => ({ ...d, incomeSource: v }))} options={["SALARY", "BUSINESS", "FREELANCE", "FARMING", "OTHER"]} />
                </div>
                <div className="rounded-2xl border border-emerald-300/20 bg-emerald-500/10 p-3 text-sm">
                  <p className="font-medium">Eligibility Estimate</p>
                  <p className="text-slate-200">{eligibility} • <span className={riskIndicator.tone}>{riskIndicator.label}</span></p>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Step 3: Loan Details</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  <Select label="Loan Package" value={draft.productType} onChange={(v) => setDraft((d) => ({ ...d, productType: v }))} options={PRODUCTS.map((p) => `${p.value}|${p.label}`)} displayMap={Object.fromEntries(PRODUCTS.map((p) => [p.value, p.label]))} parseValue={(v) => v.split("|")[0]} />
                  <Field icon={<Calculator size={16} />} type="number" label="Requested Amount (UGX)" value={String(draft.requestedAmount)} onChange={(v) => setDraft((d) => ({ ...d, requestedAmount: Number(v || 0) }))} />
                  <div className="md:col-span-2 rounded-2xl border border-white/15 p-3">
                    <label className="text-xs uppercase tracking-[0.18em] text-slate-300">Amount Slider</label>
                    <input
                      type="range"
                      min={selectedProduct.min}
                      max={selectedProduct.max}
                      step={50000}
                      value={draft.requestedAmount}
                      onChange={(e) => setDraft((d) => ({ ...d, requestedAmount: Number(e.target.value) }))}
                      className="mt-2 w-full"
                    />
                    <p className="mt-1 text-sm">{formatUGX(draft.requestedAmount)}</p>
                  </div>
                  <Field icon={<Calculator size={16} />} type="number" label="Repayment Duration (months)" value={String(draft.duration)} onChange={(v) => setDraft((d) => ({ ...d, duration: Number(v || 1) }))} />
                  <Field icon={<FileText size={16} />} label="Loan Purpose" value={draft.purpose} onChange={(v) => setDraft((d) => ({ ...d, purpose: v }))} />
                </div>
                <motion.div layout className="grid gap-3 md:grid-cols-3">
                  <SummaryCard label="Interest Rate" value={`${selectedProduct.rate}%`} />
                  <SummaryCard label="Monthly Installment" value={formatUGX(monthlyInstallment)} />
                  <SummaryCard label="Total Repayment" value={formatUGX(totalPayable)} />
                </motion.div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Step 4: Document Verification</h3>
                <p className="text-sm text-slate-300">Upload at least one required verification document.</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <UploadTile label="National ID" icon={<IdCard size={16} />} file={nationalIdFile} onFile={setNationalIdFile} />
                  <UploadTile label="Selfie / Passport" icon={<Camera size={16} />} file={selfieFile} onFile={setSelfieFile} />
                  <UploadTile label="Employment Proof" icon={<FileBadge size={16} />} file={employmentFile} onFile={setEmploymentFile} />
                  <UploadTile label="Supporting Document" icon={<FileText size={16} />} file={supportingFile} onFile={setSupportingFile} />
                </div>
                {submitting ? (
                  <div className="rounded-2xl border border-emerald-300/20 bg-emerald-500/10 p-3">
                    <p className="text-sm">Uploading verification files...</p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-emerald-400" style={{ width: `${uploadProgress}%` }} /></div>
                  </div>
                ) : null}
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Step 5: Review & Confirm</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  <ReviewCard title="Personal" lines={[draft.fullName, draft.phone, draft.nationalId, draft.address]} onEdit={() => setStep(1)} />
                  <ReviewCard title="Employment" lines={[draft.employmentStatus, draft.employerName || "N/A", `Income: ${formatUGX(draft.monthlyIncome)}`]} onEdit={() => setStep(2)} />
                  <ReviewCard title="Loan" lines={[selectedProduct.label, `Amount: ${formatUGX(draft.requestedAmount)}`, `Duration: ${draft.duration} months`, `Installment: ${formatUGX(monthlyInstallment)}`]} onEdit={() => setStep(3)} />
                  <ReviewCard title="Documents" lines={[nationalIdFile?.name || "No ID file", selfieFile?.name || "No selfie", employmentFile?.name || "No employment proof", supportingFile?.name || "No support file"]} onEdit={() => setStep(4)} />
                </div>
                <label className="flex items-start gap-2 rounded-2xl border border-white/15 p-3 text-sm">
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1" />
                  I confirm all information is accurate and agree to SAVO CASH lending and repayment terms.
                </label>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="done" {...sectionAnim} transition={{ duration: 0.3 }} className="glass rounded-3xl p-6 text-center">
            <CheckCircle2 className="mx-auto text-emerald-300" size={48} />
            <h3 className="mt-3 text-2xl font-semibold">Application Submitted Successfully</h3>
            <p className="mt-2 text-slate-300">Your loan request has been submitted and is under review.</p>
            <div className="mx-auto mt-4 max-w-md rounded-2xl border border-emerald-300/20 bg-emerald-500/10 p-4 text-left">
              <p className="text-sm">Reference Number</p>
              <p className="text-lg font-semibold">{submissionRef}</p>
              <p className="mt-2 text-sm">Estimated review time: 2 - 6 hours</p>
              <p className="text-sm">Support: +256 700 000 001</p>
            </div>
            <button className="mt-5 rounded-xl bg-emerald-600 px-5 py-2" onClick={() => { setDone(false); setStep(1); }}>Start Another Application</button>
          </motion.div>
        )}
      </AnimatePresence>

      {!done ? (
        <div className="sticky bottom-16 z-30 glass rounded-2xl p-3 md:bottom-4">
          <div className="flex items-center justify-between gap-2">
            <button disabled={step === 1 || submitting} onClick={prevStep} className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 disabled:opacity-40">
              <ChevronLeft size={16} /> Back
            </button>
            {step < 5 ? (
              <button disabled={!stepValid || submitting} onClick={nextStep} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 disabled:opacity-40">
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button disabled={!stepValid || submitting} onClick={submitLoan} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 disabled:opacity-40">
                <ShieldCheck size={16} /> {submitting ? "Submitting..." : "Submit Application"}
              </button>
            )}
          </div>
        </div>
      ) : null}

      <div className="glass rounded-2xl p-4">
        <h3 className="text-lg font-semibold">Your Applications</h3>
        <div className="mt-3 space-y-2">
          {borrowerLoans.map((l) => (
            <div key={l.id} className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
              <p className="font-medium">{l.productType} • {formatUGX(Number(l.principal))}</p>
              <p className="text-slate-300">Status: {l.status} • Risk: {l.riskIndicator}</p>
              {["PENDING", "UNDER_REVIEW"].includes(l.status) ? (
                <button className="mt-2 rounded bg-rose-700/60 px-3 py-1" onClick={() => cancelLoan(l.id)}>Cancel Pending Request</button>
              ) : null}
            </div>
          ))}
          {!borrowerLoans.length ? <p className="text-slate-300">No loan applications yet.</p> : null}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  icon,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  icon?: React.ReactNode;
  type?: string;
}) {
  return (
    <label className="block rounded-2xl border border-white/15 bg-white/5 px-3 py-2">
      <span className="text-xs uppercase tracking-[0.15em] text-slate-300">{label}</span>
      <div className="mt-1 flex items-center gap-2">
        {icon ? <span className="text-emerald-300">{icon}</span> : null}
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="min-h-10 w-full bg-transparent outline-none" />
      </div>
    </label>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  displayMap,
  parseValue,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  displayMap?: Record<string, string>;
  parseValue?: (v: string) => string;
}) {
  return (
    <label className="block rounded-2xl border border-white/15 bg-white/5 px-3 py-2">
      <span className="text-xs uppercase tracking-[0.15em] text-slate-300">{label}</span>
      <select value={value} onChange={(e) => onChange(parseValue ? parseValue(e.target.value) : e.target.value)} className="mt-1 min-h-10 w-full bg-transparent outline-none">
        {options.map((o) => {
          const key = parseValue ? parseValue(o) : o;
          return (
            <option key={o} value={o}>
              {displayMap?.[key] || o}
            </option>
          );
        })}
      </select>
    </label>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-emerald-300/20 bg-emerald-500/10 p-3">
      <p className="text-xs uppercase tracking-[0.15em] text-emerald-200">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}

function UploadTile({ label, icon, file, onFile }: { label: string; icon: React.ReactNode; file: File | null; onFile: (file: File | null) => void }) {
  return (
    <label className="rounded-2xl border border-dashed border-white/20 bg-white/5 p-4">
      <div className="flex items-center gap-2 text-sm font-medium">{icon} {label}</div>
      <input type="file" className="mt-2 block w-full text-xs" onChange={(e) => onFile(e.target.files?.[0] || null)} />
      {file ? <p className="mt-2 text-xs text-emerald-200">{file.name}</p> : <p className="mt-2 text-xs text-slate-300">Drag & drop or tap to upload</p>}
    </label>
  );
}

function ReviewCard({ title, lines, onEdit }: { title: string; lines: string[]; onEdit: () => void }) {
  return (
    <div className="rounded-2xl border border-white/15 p-3">
      <div className="flex items-center justify-between">
        <p className="font-medium">{title}</p>
        <button onClick={onEdit} className="text-xs underline">Edit</button>
      </div>
      <div className="mt-2 space-y-1 text-sm text-slate-300">
        {lines.map((line, idx) => (
          <p key={`${title}-${idx}`}>{line}</p>
        ))}
      </div>
    </div>
  );
}
