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
  PK: string; // USER#<id>
  SK: string; // META
  GSI1PK?: string; // EMAIL#<email>
  GSI1SK?: string;
  GSI2PK?: string; // ROLE#<role>
  GSI2SK?: string; // <createdAt>#<id>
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

export interface PhoneRefItem {
  PK: string; // PHONE#<phone>
  SK: string; // USER_REF
  userId: string;
}

export interface ProfRefItem {
  PK: string; // USER#<userId>
  SK: string; // PROF_REF
  professionalId: string;
}

export interface OtpChallengeItem {
  PK: string; // OTP#<identifier>#<purpose>
  SK: string; // TS#<createdAt>#<id>
  id: string;
  identifier: string;
  channel: "EMAIL" | "PHONE";
  purpose: "SIGN_IN" | "SIGN_UP";
  codeHash: string;
  attempts: number;
  maxAttempts: number;
  consumedAt: string | null;
  expiresAt: string;
  createdAt: string;
}

export interface CustomerProfileItem {
  PK: string; // USER#<userId>
  SK: string; // CUSTOMER_PROFILE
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
  concernCategories: string; // JSON string
  concernSummaryPrivate: string | null;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProfessionalProfileItem {
  PK: string; // PROF#<id>
  SK: string; // META
  GSI1PK: string; // SLUG#<slug>
  GSI1SK: string; // PROF#<id>
  GSI2PK: string; // PROF_STATUS#<verificationStatus>
  GSI2SK: string; // <createdAt>#<id>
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
  languages: string; // JSON string
  specialties: string; // JSON string
  city: string;
  officeAddress: string | null;
  doorstepCoverage: string; // JSON string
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
  PK: string; // PROF#<profId>
  SK: string; // SERVICE#<id>
  id: string;
  professionalId: string;
  mode: ConsultationMode;
  title: string;
  durationMinutes: number;
  feeInINR: number;
  description: string;
  availableDays: string; // JSON string
  isActive: boolean;
}

export interface CredentialItem {
  PK: string; // PROF#<profId>
  SK: string; // CRED#<id>
  GSI1PK: string; // CRED#<id>
  GSI1SK: string; // META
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

export interface AvailabilityRuleItem {
  PK: string; // PROF#<profId>
  SK: string; // RULE#<id>
  id: string;
  professionalId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  bufferMinutes: number;
  modes: string; // JSON string
  isActive: boolean;
}

export interface AvailabilityOverrideItem {
  PK: string; // PROF#<profId>
  SK: string; // OVERRIDE#<date>
  id: string;
  professionalId: string;
  date: string;
  isAvailable: boolean;
  reason: string | null;
}

export interface BookingItem {
  PK: string; // BOOKING#<id>
  SK: string; // META
  GSI1PK: string; // CUST_BOOKINGS#<customerId>
  GSI1SK: string; // <createdAt>#<id>
  GSI2PK: string; // PROF_BOOKINGS#<profId>
  GSI2SK: string; // <scheduledDate>#<id>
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
  PK: string; // BOOKING#<bookingId>
  SK: string; // PAYMENT
  GSI1PK: string; // ORDER#<gatewayOrderId>
  GSI1SK: string; // BOOKING#<bookingId>
  GSI2PK: string; // TYPE#PAYMENT
  GSI2SK: string; // <createdAt>#<id>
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
  PK: string; // BOOKING#<bookingId>
  SK: string; // REFUND#<createdAt>#<id>
  GSI1PK: string; // TYPE#REFUND
  GSI1SK: string; // <createdAt>#<id>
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
  PK: string; // PROF#<profId>
  SK: string; // LEDGER#<createdAt>#<id>
  GSI1PK: string; // UNSETTLED#<profId> | SETTLED#<settlementId>
  GSI1SK: string; // <createdAt>#<id>
  GSI2PK: string; // TYPE#LEDGER
  GSI2SK: string; // <createdAt>#<id>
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
  PK: string; // PROF#<profId>
  SK: string; // SETTLEMENT#<createdAt>#<id>
  GSI1PK: string; // TYPE#SETTLEMENT
  GSI1SK: string; // <createdAt>#<id>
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
  PK: string; // CONFIG#COMMISSION
  SK: string; // DEFAULT | <profId>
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
  PK: string; // COMPLAINT#<id>
  SK: string; // META
  GSI1PK: string; // USER_COMPLAINTS#<reporterUserId>
  GSI1SK: string; // <createdAt>#<id>
  GSI2PK: string; // TYPE#COMPLAINT
  GSI2SK: string; // <createdAt>#<id>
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

export interface NotificationItem {
  PK: string; // USER#<userId>
  SK: string; // NOTIF#<createdAt>#<id>
  id: string;
  userId: string;
  channel: "IN_APP" | "EMAIL" | "SMS";
  title: string;
  body: string;
  category: string;
  isRead: boolean;
  deliveryStatus: string;
  createdAt: string;
}

export interface AdminAuditLogItem {
  PK: string; // AUDIT
  SK: string; // <createdAt>#<id>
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
