import { z } from "zod";

/**
 * Shared Zod validation schemas for client forms & server API routes.
 */

export const otpChannelSchema = z.enum(["EMAIL", "PHONE"]);
export const otpPurposeSchema = z.enum(["SIGN_UP", "SIGN_IN"]);

export function normalizeIdentifier(identifier: string, channel: "EMAIL" | "PHONE"): string {
  const trimmed = identifier.trim();
  if (channel === "EMAIL") {
    return trimmed.toLowerCase();
  }
  // Normalize Indian phone numbers: strip spaces/dashes, ensure +91 prefix if 10 digits
  const digits = trimmed.replace(/[\s\-()]/g, "");
  if (/^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  return digits;
}

export const requestOtpSchema = z
  .object({
    channel: otpChannelSchema,
    purpose: otpPurposeSchema,
    identifier: z.string().min(3, "Please enter a valid email or mobile number"),
  })
  .superRefine((data, ctx) => {
    if (data.channel === "EMAIL") {
      const emailCheck = z.string().email().safeParse(data.identifier.trim());
      if (!emailCheck.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["identifier"],
          message: "Please enter a valid email address.",
        });
      }
    } else {
      const normalized = normalizeIdentifier(data.identifier, "PHONE");
      if (!/^\+91[6-9]\d{9}$/.test(normalized)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["identifier"],
          message: "Please enter a valid 10-digit Indian mobile number.",
        });
      }
    }
  });

export const verifyOtpSchema = z.object({
  channel: otpChannelSchema,
  purpose: otpPurposeSchema,
  identifier: z.string().min(3),
  code: z.string().regex(/^\d{6}$/, "Please enter the 6-digit verification code."),
  name: z.string().min(2, "Please enter your name.").max(80).optional(),
  ageConfirmed: z.boolean().optional(),
  acceptedPrivacy: z.boolean().optional(),
  acceptedTerms: z.boolean().optional(),
  acceptedNonEmergency: z.boolean().optional(),
});

export const customerOnboardingSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  ageConfirmed: z.boolean().refine((v) => v === true, {
    message: "You must confirm that you are 18 years or older.",
  }),
  preferredLanguage: z.string().min(2),
  city: z.string().max(60).optional(),
  timezone: z.string().min(2),
  preferredGender: z.string().optional(),
  preferredMode: z.enum(["CALL", "ONLINE_VIDEO", "IN_OFFICE", "DOORSTEP", "ANY"]).optional(),
  budgetMaxInINR: z.number().int().min(500).max(10000).optional(),
  communicationStyle: z.string().max(100).optional(),
  concernCategories: z.array(z.string()).max(6),
  concernSummaryPrivate: z.string().max(500).optional(),
});

export const professionalRegisterSchema = z
  .object({
    fullName: z.string().min(3, "Full legal/professional name is required").max(100),
    email: z.string().email("Valid email address is required"),
    phone: z.string().min(10, "Valid Indian mobile number is required"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100),
    designation: z.enum([
      "Clinical Psychologist",
      "Counselling Psychologist",
      "Psychotherapist",
      "Expressive Arts Therapist",
      "Child & Adolescent Specialist",
    ]),
    experienceYears: z.coerce.number().int().min(0).max(60),
    qualificationSummary: z
      .string()
      .min(5, "Please list your highest relevant degree and university"),
    isRciRegistered: z.boolean(),
    rciNumber: z.string().max(40).optional(),
    languages: z.array(z.string()).min(1, "Select at least one spoken language"),
    specialties: z.array(z.string()).min(1, "Select at least one area of focus"),
    city: z.string().min(2, "Primary practice city is required"),
    bio: z
      .string()
      .min(30, "Please write a brief introduction (at least 30 characters)")
      .max(1200),
    therapeuticApproach: z
      .string()
      .min(15, "Describe your counselling approach (at least 15 characters)")
      .max(500),
    modes: z
      .array(z.enum(["CALL", "ONLINE_VIDEO", "IN_OFFICE", "DOORSTEP"]))
      .min(1, "Select at least one consultation mode"),
    feeInINR: z.coerce.number().int().min(400, "Minimum fee is ₹400").max(15000),
    officeAddress: z.string().max(250).optional(),
    doorstepCoverage: z.string().max(250).optional(),
    privateHomeAddress: z.string().max(250).optional(),
    acceptedVerificationPolicy: z.boolean().refine((v) => v === true, {
      message: "You must consent to the credential verification process.",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.designation === "Clinical Psychologist" && !data.isRciRegistered) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["isRciRegistered"],
        message: "Clinical Psychologists in India must hold valid RCI registration.",
      });
    }
    if (data.isRciRegistered && (!data.rciNumber || data.rciNumber.trim().length < 4)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["rciNumber"],
        message: "Please provide your RCI CRR registration number.",
      });
    }
    if (data.modes.includes("IN_OFFICE") && (!data.officeAddress || data.officeAddress.trim().length < 8)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["officeAddress"],
        message: "Clinic address is required when offering In-Office consultations.",
      });
    }
  });

export const passwordLoginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const adminDecisionSchema = z.object({
  verificationStatus: z.enum([
    "UNDER_REVIEW",
    "APPROVED",
    "NEEDS_MORE_INFO",
    "REJECTED",
    "SUSPENDED",
  ]),
  reviewNote: z.string().max(800).optional(),
  verifyAllCredentials: z.boolean().optional(),
});

export const createBookingSchema = z.object({
  professionalId: z.string().min(1),
  mode: z.enum(["CALL", "ONLINE_VIDEO", "IN_OFFICE", "DOORSTEP"]),
  scheduledDate: z.string().min(4),
  scheduledTime: z.string().min(3),
  concernCategory: z.string().optional(),
  notes: z.string().max(400).optional(),
});
