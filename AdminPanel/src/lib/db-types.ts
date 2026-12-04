export type UserRole = "CUSTOMER" | "PROFESSIONAL" | "ADMIN" | "SUPER_ADMIN";
export type VerificationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "NEEDS_MORE_INFO"
  | "REJECTED"
  | "SUSPENDED";
export type ConsultationMode = "CALL" | "ONLINE_VIDEO" | "IN_OFFICE" | "DOORSTEP";
export type CredentialType = "DEGREE" | "RCI_CERTIFICATE" | "IDENTITY_PROOF";
export type CredentialStatus = "PENDING" | "VERIFIED" | "REJECTED";
export type BookingStatus =
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "RESCHEDULED"
  | "REFUND_PENDING"
  | "REFUNDED";
export type PaymentStatus =
  | "PENDING"
  | "CAPTURED"
  | "FAILED"
  | "REFUND_PENDING"
  | "REFUNDED";
export type RefundStatus = "PENDING" | "PROCESSED" | "FAILED";
export type SettlementStatus = "PENDING" | "PROCESSED";
export type ComplaintStatus = "OPEN" | "IN_REVIEW" | "RESOLVED";

export interface UserItem {
  PK: string;
  SK: string;
  GSI1PK?: string;
  GSI1SK?: string;
  GSI2PK?: string;
  GSI2SK?: string;
  id: string;
  role: UserRole;
  name: string;
  email: string | null;
  phone: string | null;
  passwordHash?: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfileItem {
  PK: string;
  SK: string;
  id: string;
  userId: string;
  ageConfirmed: boolean;
  preferredLanguage: string;
  city: string | null;
  timezone: string;
  preferredGender: string | null;
  preferredMode: string | null;
  budgetMaxInINR: number | null;
  communicationStyle: string | null;
  concernCategories: string;
  concernSummaryPrivate: string | null;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProfessionalProfileItem {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  GSI2PK: string;
  GSI2SK: string;
  id: string;
  userId: string;
  slug: string;
  fullName: string;
  designation: string;
  gender: string | null;
  avatarUrl: string | null;
  experienceYears: number;
  qualificationSummary: string;
  bio: string;
  therapeuticApproach: string;
  languages: string;
  specialties: string;
  city: string;
  officeAddress: string | null;
  doorstepCoverage: string;
  privateHomeAddress: string | null;
  isRciRegistered: boolean;
  rciNumber: string | null;
  startingFeeInINR: number;
  nextAvailableSlot: string;
  commissionOverridePercent: number | null;
  verificationStatus: VerificationStatus;
  adminReviewNote: string | null;
  verifiedAt: string | null;
  verifiedByAdminId: string | null;
  isSampleProfile: boolean;
  isUserActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceOfferingItem {
  PK: string;
  SK: string;
  id: string;
  professionalId: string;
  mode: ConsultationMode;
  title: string;
  durationMinutes: number;
  feeInINR: number;
  description: string;
  availableDays: string;
  isActive: boolean;
}

export interface CredentialItem {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  id: string;
  professionalId: string;
  userId: string;
  type: CredentialType;
  title: string;
  institution: string | null;
  registrationNumber: string | null;
  yearOfCompletion: number | null;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  storageKey: string;
  s3Key: string | null;
  status: CredentialStatus;
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingItem {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  GSI2PK: string;
  GSI2SK: string;
  id: string;
  bookingRef: string;
  customerId: string;
  customerName: string;
  customerEmail: string | null;
  professionalId: string;
  professionalUserId: string;
  professionalName: string;
  professionalSlug: string;
  professionalDesignation: string;
  professionalAvatarUrl: string | null;
  professionalCity: string;
  mode: ConsultationMode;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes: number;
  feeInINR: number;
  concernCategory: string | null;
  meetingLink: string | null;
  notes: string | null;
  status: BookingStatus;
  cancelReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentItem {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  GSI2PK: string;
  GSI2SK: string;
  id: string;
  bookingId: string;
  bookingRef: string;
  customerName: string;
  professionalName: string;
  gateway: string;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  idempotencyKey: string;
  amountInINR: number;
  currency: string;
  status: PaymentStatus;
  webhookVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RefundItem {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  id: string;
  bookingId: string;
  bookingRef: string;
  paymentId: string;
  amountInINR: number;
  reason: string;
  status: RefundStatus;
  processedAt: string | null;
  createdAt: string;
}

export interface LedgerEntryItem {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  GSI2PK: string;
  GSI2SK: string;
  id: string;
  professionalId: string;
  professionalName: string;
  professionalDesignation: string;
  bookingId: string;
  bookingRef: string;
  scheduledDate: string;
  mode: string;
  settlementId: string | null;
  entryType: "SESSION_EARNING" | "REFUND_REVERSAL";
  grossAmountInINR: number;
  commissionPercent: number;
  platformShareInINR: number;
  professionalShareInINR: number;
  createdAt: string;
}

export interface SettlementItem {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  id: string;
  professionalId: string;
  professionalName: string;
  periodLabel: string;
  totalGrossInINR: number;
  totalCommissionInINR: number;
  netPayoutInINR: number;
  status: SettlementStatus;
  referenceNumber: string | null;
  entryCount: number;
  paidAt: string | null;
  createdAt: string;
}

export interface CommissionRuleItem {
  PK: string;
  SK: string;
  id: string;
  name: string;
  professionalId: string | null;
  professionalName: string | null;
  commissionPercent: number;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ComplaintItem {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  GSI2PK: string;
  GSI2SK: string;
  id: string;
  bookingId: string | null;
  bookingRef: string | null;
  reporterUserId: string;
  reporterName: string;
  reporterEmail: string | null;
  subject: string;
  description: string;
  status: ComplaintStatus;
  resolutionNote: string | null;
  resolvedByAdminId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAuditLogItem {
  PK: string;
  SK: string;
  id: string;
  actorUserId: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  metadata: string | null;
  createdAt: string;
}
