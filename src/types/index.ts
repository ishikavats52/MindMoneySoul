/**
 * MindMoneySoul Core Domain Types & Interfaces
 * Phase 0 Specification
 */

export type UserRole = "CUSTOMER" | "PROFESSIONAL" | "ADMIN" | "SUPER_ADMIN";

export type ConsultationMode = "CALL" | "ONLINE_VIDEO" | "IN_OFFICE" | "DOORSTEP";

export type ProfessionalDesignation =
  | "Clinical Psychologist"
  | "Counselling Psychologist"
  | "Psychotherapist"
  | "Expressive Arts Therapist"
  | "Child & Adolescent Specialist";

export type VerificationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "NEEDS_MORE_INFO"
  | "REJECTED"
  | "SUSPENDED";

export type AppointmentStatus =
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "RESCHEDULED"
  | "REFUND_PENDING"
  | "REFUNDED";

export interface ConcernCategory {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  iconName: string;
  popular: boolean;
}

export interface ProfessionalServiceOffering {
  mode: ConsultationMode;
  title: string;
  durationMinutes: number;
  feeInINR: number;
  description: string;
  availableDays: string[];
}

export interface ProfessionalCredential {
  degree: string;
  institution: string;
  yearOfCompletion: number;
  rciNumber?: string; // Mandatory for Clinical Psychologists in India
  verified: boolean;
  verifiedAt?: string;
}

export interface ProfessionalProfile {
  id: string;
  slug: string;
  fullName: string;
  title: ProfessionalDesignation;
  avatarUrl: string;
  experienceYears: number;
  qualificationSummary: string;
  languages: string[];
  city: string;
  verificationStatus: VerificationStatus;
  isRciRegistered: boolean;
  rciNumber?: string;
  bio: string;
  therapeuticApproach: string;
  specialties: string[];
  services: ProfessionalServiceOffering[];
  ratingAverage?: number; // Only for genuine moderated reviews in Phase 10
  reviewCount: number;
  startingFee: number;
  nextAvailableSlot: string;
  isMock: true;
}

export interface AppointmentRecord {
  id: string;
  bookingRef: string;
  customerId: string;
  customerName: string;
  professionalId: string;
  professionalName: string;
  professionalAvatar: string;
  mode: ConsultationMode;
  scheduledAt: string;
  durationMinutes: number;
  feePaidInINR: number;
  status: AppointmentStatus;
  meetingLink?: string;
  locationAddress?: string;
  concernCategory: string;
  notes?: string;
  isMock: true;
}
