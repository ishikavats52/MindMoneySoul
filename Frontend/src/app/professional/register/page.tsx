"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Upload,
  CheckCircle2,
  FileText,
  AlertCircle,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

import { AuthSanctuaryShell } from "@/components/auth/AuthSanctuaryShell";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { MOCK_CONCERN_CATEGORIES } from "@/data/mock";
import { ConsultationMode } from "@/types";

const LANGUAGES_LIST = [
  "English",
  "Hindi",
  "Bengali",
  "Tamil",
  "Marathi",
  "Telugu",
  "Kannada",
  "Malayalam",
  "Punjabi",
  "Gujarati",
  "Urdu",
];

export default function ProfessionalRegisterPage() {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Step 1: Identity & Account
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [city, setCity] = React.useState("");
  const [designation, setDesignation] = React.useState<
    | "Clinical Psychologist"
    | "Counselling Psychologist"
    | "Psychotherapist"
    | "Expressive Arts Therapist"
    | "Child & Adolescent Specialist"
  >("Counselling Psychologist");
  const [experienceYears, setExperienceYears] = React.useState(3);

  // Step 2: Credentials & Specialties
  const [qualificationSummary, setQualificationSummary] = React.useState("");
  const [isRciRegistered, setIsRciRegistered] = React.useState(false);
  const [rciNumber, setRciNumber] = React.useState("");
  const [languages, setLanguages] = React.useState<string[]>(["English", "Hindi"]);
  const [specialties, setSpecialties] = React.useState<string[]>([
    "Anxiety & Overwhelm",
  ]);
  const [bio, setBio] = React.useState("");
  const [therapeuticApproach, setTherapeuticApproach] = React.useState("");

  // Step 3: Modes & Fees
  const [modes, setModes] = React.useState<ConsultationMode[]>(["ONLINE_VIDEO"]);
  const [feeInINR, setFeeInINR] = React.useState(1200);
  const [officeAddress, setOfficeAddress] = React.useState("");
  const [doorstepCoverage, setDoorstepCoverage] = React.useState("");
  const [privateHomeAddress, setPrivateHomeAddress] = React.useState("");

  // Step 4: Files & Consent
  const [degreeFile, setDegreeFile] = React.useState<File | null>(null);
  const [identityFile, setIdentityFile] = React.useState<File | null>(null);
  const [rciFile, setRciFile] = React.useState<File | null>(null);
  const [acceptedVerificationPolicy, setAcceptedVerificationPolicy] =
    React.useState(false);

  const toggleItem = <T extends string>(
    item: T,
    list: T[],
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setter(
      list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
    );
  };

  const validateStep = (targetStep: number): boolean => {
    setError(null);
    if (step === 1 && targetStep > 1) {
      if (fullName.trim().length < 3) {
        setError("Please enter your full professional name.");
        return false;
      }
      if (!email.includes("@")) {
        setError("Please enter a valid email address.");
        return false;
      }
      if (phone.replace(/\D/g, "").length < 10) {
        setError("Please enter a valid 10-digit Indian mobile number.");
        return false;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return false;
      }
      if (city.trim().length < 2) {
        setError("Please enter your primary practice city.");
        return false;
      }
    }
    if (step === 2 && targetStep > 2) {
      if (qualificationSummary.trim().length < 5) {
        setError("Please summarize your highest relevant degree and university.");
        return false;
      }
      if (designation === "Clinical Psychologist" && !isRciRegistered) {
        setError("Clinical Psychologists in India must hold RCI registration.");
        return false;
      }
      if (isRciRegistered && rciNumber.trim().length < 4) {
        setError("Please provide your valid RCI CRR registration number.");
        return false;
      }
      if (languages.length === 0) {
        setError("Select at least one spoken language.");
        return false;
      }
      if (specialties.length === 0) {
        setError("Select at least one concern area you specialize in.");
        return false;
      }
      if (bio.trim().length < 30) {
        setError("Your clinical biography must be at least 30 characters.");
        return false;
      }
      if (therapeuticApproach.trim().length < 15) {
        setError("Describe your counselling approach (at least 15 characters).");
        return false;
      }
    }
    if (step === 3 && targetStep > 3) {
      if (modes.length === 0) {
        setError("Select at least one consultation mode.");
        return false;
      }
      if (modes.includes("IN_OFFICE") && officeAddress.trim().length < 8) {
        setError("Clinic address is required for In-Office consultations.");
        return false;
      }
    }
    return true;
  };

  const goToStep = (next: number) => {
    if (validateStep(next)) {
      setStep(next);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!degreeFile || !identityFile) {
      setError("Please upload both your degree certificate and government identity proof.");
      return;
    }
    if (isRciRegistered && !rciFile) {
      setError("Please upload your RCI Registration Certificate.");
      return;
    }
    if (!acceptedVerificationPolicy) {
      setError("Please accept the credential verification and ethics policy.");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("password", password);
      formData.append("city", city);
      formData.append("designation", designation);
      formData.append("experienceYears", String(experienceYears));
      formData.append("qualificationSummary", qualificationSummary);
      formData.append("isRciRegistered", String(isRciRegistered));
      formData.append("rciNumber", rciNumber);
      formData.append("languages", JSON.stringify(languages));
      formData.append("specialties", JSON.stringify(specialties));
      formData.append("bio", bio);
      formData.append("therapeuticApproach", therapeuticApproach);
      formData.append("modes", JSON.stringify(modes));
      formData.append("feeInINR", String(feeInINR));
      formData.append("officeAddress", officeAddress);
      formData.append("doorstepCoverage", doorstepCoverage);
      formData.append("privateHomeAddress", privateHomeAddress);
      formData.append("acceptedVerificationPolicy", String(acceptedVerificationPolicy));
      formData.append("degreeFile", degreeFile);
      formData.append("identityFile", identityFile);
      if (rciFile) formData.append("rciFile", rciFile);

      const res = await fetch("/api/professional/register", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Unable to submit application.");
        return;
      }

      router.push(data.redirectTo || "/professional/application-status");
      router.refresh();
    } catch {
      setError("Network error submitting your application. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSanctuaryShell
      portal="professional"
      mode="sign-up"
      headline="Join India's trusted standard for verified care."
      subheadline="Submit your qualifications and RCI/degree documents. Once verified by our compliance team, your profile goes live for client bookings."
    >
      <div className="space-y-6">
        {/* Progress Header */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3 py-1 rounded-full">
              Practitioner Onboarding
            </span>
            <span className="text-xs font-semibold text-deep-forest">
              Step {step} of 4
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[
              "Identity",
              "Credentials",
              "Services",
              "Verification",
            ].map((label, idx) => {
              const stepNum = idx + 1;
              const active = step >= stepNum;
              return (
                <div key={label} className="space-y-1">
                  <div
                    className={`h-1.5 rounded-full transition-colors ${
                      active ? "bg-deep-forest" : "bg-pale-sage"
                    }`}
                  />
                  <div
                    className={`text-[10px] font-semibold ${
                      step === stepNum ? "text-deep-forest" : "text-muted-text"
                    }`}
                  >
                    {label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-status-danger flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-deep-forest">
                Practitioner Identity & Contact
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name (with Title if applicable)"
                  placeholder="e.g. Dr. Meera Krishnan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Select
                  label="Professional Designation"
                  value={designation}
                  onChange={(e) => {
                    const nextVal = e.target.value as typeof designation;
                    setDesignation(nextVal);
                    if (nextVal === "Clinical Psychologist") {
                      setIsRciRegistered(true);
                    }
                  }}
                  options={[
                    { value: "Clinical Psychologist", label: "Clinical Psychologist (RCI)" },
                    { value: "Counselling Psychologist", label: "Counselling Psychologist" },
                    { value: "Psychotherapist", label: "Psychotherapist" },
                    { value: "Expressive Arts Therapist", label: "Expressive Arts Therapist" },
                    { value: "Child & Adolescent Specialist", label: "Child & Adolescent Specialist" },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Professional Email"
                  type="email"
                  placeholder="doctor@clinic.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Input
                  label="Mobile Number (+91)"
                  type="tel"
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                  <Input
                    label="Account Password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-8 text-muted-text hover:text-deep-forest"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Practice City"
                    placeholder="e.g. Pune"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                  <Input
                    label="Years Exp."
                    type="number"
                    min={0}
                    max={60}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => goToStep(2)}
                  className="rounded-2xl gap-2"
                >
                  <span>Next: Qualifications</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-deep-forest">
                Qualifications, RCI & Clinical Focus
              </h2>

              <Input
                label="Academic Qualification Summary"
                placeholder="e.g. M.Phil Clinical Psychology (NIMHANS), M.A. Psychology"
                value={qualificationSummary}
                onChange={(e) => setQualificationSummary(e.target.value)}
                required
              />

              <div className="p-4 rounded-2xl bg-soft-sage/50 border border-border-subtle space-y-3">
                <label className="flex items-center gap-2.5 text-xs font-semibold text-deep-forest cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isRciRegistered}
                    disabled={designation === "Clinical Psychologist"}
                    onChange={(e) => setIsRciRegistered(e.target.checked)}
                    className="rounded accent-deep-forest w-4 h-4"
                  />
                  <span>
                    I hold an active Rehabilitation Council of India (RCI) CRR registration
                  </span>
                </label>

                {isRciRegistered && (
                  <Input
                    label="RCI CRR Registration Number"
                    placeholder="e.g. A19842-RCI"
                    value={rciNumber}
                    onChange={(e) => setRciNumber(e.target.value)}
                  />
                )}
              </div>

              {/* Languages */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/75">
                  Languages Spoken in Sessions
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {LANGUAGES_LIST.map((lang) => {
                    const active = languages.includes(lang);
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => toggleItem(lang, languages, setLanguages)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                          active
                            ? "bg-deep-forest text-warm-ivory border-deep-forest"
                            : "bg-white text-ink border-border-subtle hover:bg-soft-sage"
                        }`}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Specialties */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/75">
                  Areas of Clinical Focus
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {MOCK_CONCERN_CATEGORIES.map((c) => {
                    const active = specialties.includes(c.name);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleItem(c.name, specialties, setSpecialties)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                          active
                            ? "bg-pale-sage text-deep-forest border-deep-forest font-semibold"
                            : "bg-white text-ink border-border-subtle hover:bg-soft-sage"
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/75">
                  Professional Biography (Public)
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share your clinical background and populations you support..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-border-subtle text-sm focus:outline-none focus:border-deep-forest"
                />
              </div>

              <Input
                label="Therapeutic Approach (No outcome guarantees)"
                placeholder="e.g. Collaborative CBT and mindfulness paced to your comfort."
                value={therapeuticApproach}
                onChange={(e) => setTherapeuticApproach(e.target.value)}
              />

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="ghost" onClick={() => setStep(1)} className="gap-1.5">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </Button>
                <Button type="button" variant="primary" onClick={() => goToStep(3)} className="rounded-2xl gap-2">
                  <span>Next: Services & Fees</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-deep-forest">
                Services, Fees & Practice Locations
              </h2>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/75">
                  Consultation Modes You Offer
                </label>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  {(
                    [
                      { id: "ONLINE_VIDEO", label: "Online Video Therapy" },
                      { id: "CALL", label: "Counselling on Call (Audio)" },
                      { id: "IN_OFFICE", label: "In-Office Clinic Visits" },
                      { id: "DOORSTEP", label: "Doorstep Home Visits" },
                    ] as const
                  ).map((m) => {
                    const active = modes.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleItem(m.id, modes, setModes)}
                        className={`p-3 rounded-2xl border text-left font-semibold transition-all flex items-center gap-2 ${
                          active
                            ? "bg-deep-forest text-warm-ivory border-deep-forest"
                            : "bg-soft-sage/30 text-ink border-border-subtle hover:bg-soft-sage"
                        }`}
                      >
                        <CheckCircle2 className={`w-4 h-4 ${active ? "text-sage" : "text-stone-300"}`} />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Input
                label="Standard Session Fee (INR)"
                type="number"
                min={400}
                max={15000}
                value={feeInINR}
                onChange={(e) => setFeeInINR(Number(e.target.value))}
                helperText="Transparent flat consultation fee shown publicly to clients."
              />

              {modes.includes("IN_OFFICE") && (
                <Input
                  label="Public Clinic / Practice Address"
                  placeholder="Clinic name, street, neighborhood, city, PIN"
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                />
              )}

              {modes.includes("DOORSTEP") && (
                <Input
                  label="Doorstep Coverage Areas (comma-separated)"
                  placeholder="e.g. Indiranagar, Koramangala, HSR Layout"
                  value={doorstepCoverage}
                  onChange={(e) => setDoorstepCoverage(e.target.value)}
                />
              )}

              <Input
                label="Private Residential Address (Internal Verification Only)"
                placeholder="Never exposed publicly on the platform"
                value={privateHomeAddress}
                onChange={(e) => setPrivateHomeAddress(e.target.value)}
                helperText="Protected by strict privacy controls; visible only to verification admins."
              />

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="ghost" onClick={() => setStep(2)} className="gap-1.5">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </Button>
                <Button type="button" variant="primary" onClick={() => goToStep(4)} className="rounded-2xl gap-2">
                  <span>Next: Upload Credentials</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl text-deep-forest">
                  Private Credential Verification Vault
                </h2>
                <p className="text-xs text-muted-text mt-1">
                  Documents are stored privately (PDF, PNG, JPG up to 5 MB) and reviewed by Platform Administrators before approval.
                </p>
              </div>

              {/* Upload Fields */}
              <div className="space-y-3">
                {[
                  {
                    label: "Highest Relevant Degree Certificate *",
                    file: degreeFile,
                    setter: setDegreeFile,
                    id: "degree-upload",
                  },
                  {
                    label: "Government Photo Identity Proof (Aadhaar / PAN / Passport) *",
                    file: identityFile,
                    setter: setIdentityFile,
                    id: "identity-upload",
                  },
                  ...(isRciRegistered
                    ? [
                        {
                          label: "RCI Central Rehabilitation Register Certificate *",
                          file: rciFile,
                          setter: setRciFile,
                          id: "rci-upload",
                        },
                      ]
                    : []),
                ].map((doc) => (
                  <label
                    key={doc.id}
                    htmlFor={doc.id}
                    className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-dashed border-deep-forest/30 bg-soft-sage/40 hover:bg-soft-sage/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white border border-border-subtle flex items-center justify-center shrink-0 text-deep-forest">
                        {doc.file ? <FileText className="w-5 h-5 text-status-success" /> : <Upload className="w-5 h-5" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-deep-forest">
                          {doc.label}
                        </div>
                        <div className="text-[11px] text-muted-text truncate">
                          {doc.file
                            ? `${doc.file.name} (${Math.round(doc.file.size / 1024)} KB)`
                            : "Click to choose PDF, PNG, or JPG (max 5 MB)"}
                        </div>
                      </div>
                    </div>
                    <span className="px-3 py-1.5 rounded-xl bg-white border border-border-subtle text-[11px] font-semibold text-deep-forest shrink-0">
                      {doc.file ? "Replace" : "Upload"}
                    </span>
                    <input
                      id={doc.id}
                      type="file"
                      accept=".pdf,image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        const selected = e.target.files?.[0] || null;
                        doc.setter(selected);
                      }}
                    />
                  </label>
                ))}
              </div>

              <label className="flex items-start gap-2.5 p-4 rounded-2xl bg-soft-sage/50 border border-border-subtle text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedVerificationPolicy}
                  onChange={(e) => setAcceptedVerificationPolicy(e.target.checked)}
                  className="mt-0.5 rounded accent-deep-forest w-4 h-4"
                />
                <span>
                  I declare these credentials are genuine and consent to manual verification by MindMoneySoul Administrators. I understand my profile will remain hidden until approved.
                </span>
              </label>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="ghost" onClick={() => setStep(3)} className="gap-1.5">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmitting}
                  className="rounded-2xl gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Submit for Admin Approval</span>
                </Button>
              </div>
            </div>
          )}
        </form>

        <div className="pt-4 border-t border-border-subtle/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-text">
          <span>
            Already submitted an application?{" "}
            <Link href="/professional/login" className="font-semibold text-deep-forest underline">
              Sign in to Practitioner Portal
            </Link>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px]">
            <Lock className="w-3.5 h-3.5 text-deep-forest" />
            Private Credential Vault
          </span>
        </div>
      </div>
    </AuthSanctuaryShell>
  );
}
