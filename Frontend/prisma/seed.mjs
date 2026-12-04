import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function ensureSampleCredentialFile(fileName, title) {
  const dir = path.join(process.cwd(), "storage", "credentials");
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, fileName);
  if (!fs.existsSync(filePath)) {
    const content = `MindMoneySoul Prototype Verification Document\nDocument: ${title}\nStatus: Sample file for Admin review preview only.\n`;
    fs.writeFileSync(filePath, content, "utf8");
  }
  return fs.statSync(filePath).size;
}

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@mindmoneysoul.in";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@MindMoneySoul2026";

  // 1. Seed Super Admin
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: "SUPER_ADMIN",
      name: "Platform Compliance Lead",
      passwordHash: hashPassword(adminPassword),
      emailVerified: true,
      isActive: true,
    },
    create: {
      role: "SUPER_ADMIN",
      name: "Platform Compliance Lead",
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      emailVerified: true,
      isActive: true,
    },
  });

  // 2. Seed Sample Customer
  const customer = await prisma.user.upsert({
    where: { email: "rahul.mehta@example.com" },
    update: {},
    create: {
      role: "CUSTOMER",
      name: "Rahul Mehta",
      email: "rahul.mehta@example.com",
      phone: "+919876543210",
      emailVerified: true,
      phoneVerified: true,
      isActive: true,
      customerProfile: {
        create: {
          ageConfirmed: true,
          preferredLanguage: "English",
          city: "Bengaluru",
          timezone: "Asia/Kolkata",
          preferredMode: "ONLINE_VIDEO",
          budgetMaxInINR: 1800,
          communicationStyle: "Structured & collaborative",
          concernCategories: JSON.stringify(["Workplace Stress & Burnout", "Anxiety & Overwhelm"]),
          onboardingCompleted: true,
        },
      },
      consentRecords: {
        create: {
          policyVersion: "2026-11-30",
          termsVersion: "2026-11-30",
          acceptedPrivacy: true,
          acceptedTerms: true,
          acceptedNonEmergency: true,
        },
      },
    },
  });

  // 3. Seed Approved Sample Professionals + Pending Verification Queue Applicants
  const demoProfessionals = [
    {
      email: "ananya.sen@example.com",
      phone: "+919811100001",
      slug: "dr-ananya-sen",
      fullName: "Dr. Ananya Sen",
      designation: "Clinical Psychologist",
      avatarUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
      experienceYears: 11,
      qualificationSummary: "M.Phil Clinical Psychology (NIMHANS), Ph.D",
      bio: "Specializing in Cognitive Behavioral Therapy (CBT) and Mindfulness-Based Cognitive Therapy for adults experiencing anxiety, mood disorders, and high-pressure career transitions in Bengaluru tech corridors.",
      therapeuticApproach: "Collaborative, evidence-informed, and paced to your emotional comfort without rushing.",
      languages: ["English", "Hindi", "Bengali"],
      specialties: ["Anxiety & Overwhelm", "Workplace Stress & Burnout", "Grief, Loss & Major Life Shifts"],
      city: "Bengaluru",
      officeAddress: "MindWell Clinic, 12th Main Rd, Indiranagar, Bengaluru, Karnataka 560038",
      doorstepCoverage: ["Indiranagar", "Koramangala", "HSR Layout"],
      isRciRegistered: true,
      rciNumber: "A19842-RCI",
      startingFeeInINR: 1500,
      nextAvailableSlot: "Tomorrow, 3:30 PM",
      verificationStatus: "APPROVED",
      isSampleProfile: true,
      services: [
        {
          mode: "ONLINE_VIDEO",
          title: "Online Video Therapy",
          durationMinutes: 50,
          feeInINR: 1500,
          description: "Confidential 1-on-1 video session via secure end-to-end encrypted connection.",
          availableDays: ["Monday", "Wednesday", "Friday"],
        },
        {
          mode: "IN_OFFICE",
          title: "In-Clinic Consultation",
          durationMinutes: 50,
          feeInINR: 2000,
          description: "In-person session at Indiranagar Clinical Practice, Bengaluru.",
          availableDays: ["Tuesday", "Thursday"],
        },
      ],
    },
    {
      email: "rohit.sharma@example.com",
      phone: "+919811100002",
      slug: "rohit-sharma",
      fullName: "Rohit Sharma",
      designation: "Counselling Psychologist",
      avatarUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80",
      experienceYears: 7,
      qualificationSummary: "M.Sc Counselling Psychology, Certified Narrative Practitioner",
      bio: "Focuses on young adult identity, academic and workplace pressures, relational dynamics, and cultivating emotional resilience in South Delhi.",
      therapeuticApproach: "Humanistic, narrative, and non-judgmental dialogue grounded in active empathy.",
      languages: ["English", "Hindi", "Punjabi"],
      specialties: ["Relationship & Family Harmony", "Workplace Stress & Burnout", "Self-Worth & Body Image"],
      city: "New Delhi",
      officeAddress: "Greater Kailash 1, New Delhi, 110048",
      doorstepCoverage: [],
      isRciRegistered: false,
      rciNumber: null,
      startingFeeInINR: 900,
      nextAvailableSlot: "Today, 6:00 PM",
      verificationStatus: "APPROVED",
      isSampleProfile: true,
      services: [
        {
          mode: "CALL",
          title: "Counselling on Call (Audio)",
          durationMinutes: 45,
          feeInINR: 900,
          description: "Discreet audio consultation without video requirements. Perfect for busy schedules.",
          availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Saturday"],
        },
        {
          mode: "ONLINE_VIDEO",
          title: "Online Video Counselling",
          durationMinutes: 50,
          feeInINR: 1200,
          description: "Deep-dive video session tailored to relationship & emotional wellness.",
          availableDays: ["Monday", "Wednesday", "Saturday"],
        },
      ],
    },
    {
      email: "priya.vasudevan@example.com",
      phone: "+919811100003",
      slug: "priya-vasudevan",
      fullName: "Priya Vasudevan",
      designation: "Clinical Psychologist",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
      experienceYears: 9,
      qualificationSummary: "M.Phil Clinical Psychology, Rehabilitation Council of India (RCI)",
      bio: "Specializing in adult psycho-diagnostics, somatic regulation, stress mitigation, and doorstep elderly care consultations across South Chennai.",
      therapeuticApproach: "Integrative trauma-informed practice combining DBT, CBT, and somatic grounding.",
      languages: ["English", "Tamil", "Hindi"],
      specialties: ["Anxiety & Overwhelm", "Grief, Loss & Major Life Shifts", "Low Mood & Depression"],
      city: "Chennai",
      officeAddress: "Adyar Calm Center, Gandhi Nagar, Chennai, Tamil Nadu 600020",
      doorstepCoverage: ["Adyar", "Besant Nagar", "Thiruvanmiyur", "OMR"],
      isRciRegistered: true,
      rciNumber: "B33104-RCI",
      startingFeeInINR: 1400,
      nextAvailableSlot: "Wednesday, 11:00 AM",
      verificationStatus: "APPROVED",
      isSampleProfile: true,
      services: [
        {
          mode: "ONLINE_VIDEO",
          title: "Online Video Therapy",
          durationMinutes: 50,
          feeInINR: 1400,
          description: "Secure digital consultation from anywhere in India.",
          availableDays: ["Tuesday", "Wednesday", "Thursday"],
        },
        {
          mode: "DOORSTEP",
          title: "Doorstep Home Consultation",
          durationMinutes: 60,
          feeInINR: 2500,
          description: "Dedicated in-home consultation for eligible clients in Adyar, Besant Nagar, and OMR.",
          availableDays: ["Saturday", "Sunday"],
        },
      ],
    },
    {
      email: "farhan.akhtar@example.com",
      phone: "+919811100004",
      slug: "dr-farhan-akhtar-clin",
      fullName: "Dr. Farhan Akhtar",
      designation: "Clinical Psychologist",
      avatarUrl: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80",
      experienceYears: 14,
      qualificationSummary: "M.Phil (CIP Ranchi), Ph.D Clinical Psychology, RCI Licensed",
      bio: "Extensive clinical experience addressing panic disorders, obsessive compulsive tendencies, and burnout in Mumbai executives and entrepreneurs.",
      therapeuticApproach: "Structured Cognitive Behavioral & Exposure Response Prevention frameworks.",
      languages: ["English", "Hindi", "Urdu"],
      specialties: ["Anxiety & Overwhelm", "Workplace Stress & Burnout", "Low Mood & Depression"],
      city: "Mumbai",
      officeAddress: "Hill Road Practice, Bandra West, Mumbai, Maharashtra 400050",
      doorstepCoverage: [],
      isRciRegistered: true,
      rciNumber: "C14092-RCI",
      startingFeeInINR: 2000,
      nextAvailableSlot: "Thursday, 4:00 PM",
      verificationStatus: "APPROVED",
      isSampleProfile: true,
      services: [
        {
          mode: "ONLINE_VIDEO",
          title: "Online Video Psychotherapy",
          durationMinutes: 50,
          feeInINR: 2000,
          description: "High-confidentiality clinical psychotherapy.",
          availableDays: ["Monday", "Wednesday", "Thursday"],
        },
        {
          mode: "IN_OFFICE",
          title: "In-Clinic Bandra Consultation",
          durationMinutes: 50,
          feeInINR: 2500,
          description: "Bandra West Private Practice, Mumbai.",
          availableDays: ["Tuesday", "Saturday"],
        },
      ],
    },
    {
      email: "kavita.menon@example.com",
      phone: "+919811100005",
      slug: "kavita-menon",
      fullName: "Kavita Menon",
      designation: "Psychotherapist",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
      experienceYears: 8,
      qualificationSummary: "M.A. Applied Psychology, Expressive Arts Therapy Diploma",
      bio: "Gentle, creative, and somatic therapy focusing on body neutrality, grief, life milestones, and creative burnout.",
      therapeuticApproach: "Integrative arts, somatic exploration, and compassionate holding.",
      languages: ["English", "Hindi", "Malayalam"],
      specialties: ["Self-Worth & Body Image", "Grief, Loss & Major Life Shifts", "Anxiety & Overwhelm"],
      city: "Kochi",
      officeAddress: null,
      doorstepCoverage: ["Ernakulam", "Kakkanad", "Fort Kochi"],
      isRciRegistered: false,
      rciNumber: null,
      startingFeeInINR: 1000,
      nextAvailableSlot: "Friday, 10:00 AM",
      verificationStatus: "APPROVED",
      isSampleProfile: true,
      services: [
        {
          mode: "CALL",
          title: "Telephone Therapy Session",
          durationMinutes: 45,
          feeInINR: 1000,
          description: "Supportive voice-based reflection and grounding.",
          availableDays: ["Tuesday", "Wednesday", "Friday"],
        },
        {
          mode: "ONLINE_VIDEO",
          title: "Online Video Therapy",
          durationMinutes: 50,
          feeInINR: 1300,
          description: "Expressive and dialogue-based online care.",
          availableDays: ["Monday", "Thursday", "Saturday"],
        },
      ],
    },
    // Pending Admin Approval Applicant (Sample Queue Item)
    {
      email: "meera.krishnan@example.com",
      phone: "+919811100006",
      slug: "meera-krishnan",
      fullName: "Meera Krishnan",
      designation: "Clinical Psychologist",
      avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80",
      experienceYears: 6,
      qualificationSummary: "M.Phil Clinical Psychology (IBHAS Delhi), M.A. Psychology",
      bio: "Experienced in adult trauma-informed care, workplace stress, and panic regulation using ACT and somatic practices.",
      therapeuticApproach: "Warm, grounded, and evidence-led pacing.",
      languages: ["English", "Hindi", "Tamil"],
      specialties: ["Anxiety & Overwhelm", "Workplace Stress & Burnout"],
      city: "Pune",
      officeAddress: "Koregaon Park Studio, Pune, Maharashtra 411001",
      doorstepCoverage: [],
      isRciRegistered: true,
      rciNumber: "D28491-RCI",
      startingFeeInINR: 1400,
      nextAvailableSlot: "Pending Verification",
      verificationStatus: "SUBMITTED",
      isSampleProfile: true,
      services: [
        {
          mode: "ONLINE_VIDEO",
          title: "Online Video Therapy",
          durationMinutes: 50,
          feeInINR: 1400,
          description: "Confidential online video psychotherapy.",
          availableDays: ["Monday", "Tuesday", "Thursday", "Saturday"],
        },
      ],
    },
    // Needs More Info Applicant (Sample Queue Item)
    {
      email: "arjun.deshmukh@example.com",
      phone: "+919811100007",
      slug: "arjun-deshmukh",
      fullName: "Arjun Deshmukh",
      designation: "Counselling Psychologist",
      avatarUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80",
      experienceYears: 4,
      qualificationSummary: "M.Sc Counselling Psychology (Christ University)",
      bio: "Supports young professionals with career overwhelm, relationship communication, and emotional boundaries.",
      therapeuticApproach: "Person-centered and cognitive reframing.",
      languages: ["English", "Hindi", "Marathi"],
      specialties: ["Relationship & Family Harmony", "Workplace Stress & Burnout"],
      city: "Pune",
      officeAddress: null,
      doorstepCoverage: [],
      isRciRegistered: false,
      rciNumber: null,
      startingFeeInINR: 1000,
      nextAvailableSlot: "Pending Verification",
      verificationStatus: "NEEDS_MORE_INFO",
      adminReviewNote: "Please upload a clearer scan of your Master's provisional/convocation degree certificate showing university seal.",
      isSampleProfile: true,
      services: [
        {
          mode: "CALL",
          title: "Counselling on Call",
          durationMinutes: 45,
          feeInINR: 1000,
          description: "Voice-only supportive session.",
          availableDays: ["Wednesday", "Friday", "Saturday"],
        },
      ],
    },
  ];

  const defaultPasswordHash = hashPassword("Therapist@2026");

  for (const prof of demoProfessionals) {
    const existing = await prisma.user.findUnique({
      where: { email: prof.email },
      include: { professionalProfile: true },
    });

    if (!existing) {
      const degSize = await ensureSampleCredentialFile(`sample-${prof.slug}-degree.txt`, `${prof.fullName} — Degree Certificate`);
      const idSize = await ensureSampleCredentialFile(`sample-${prof.slug}-id.txt`, `${prof.fullName} — Government Identity Proof`);
      const credsToCreate = [
        {
          type: "DEGREE",
          title: prof.qualificationSummary,
          institution: "Accredited Indian University",
          yearOfCompletion: 2019,
          fileName: `sample-${prof.slug}-degree.txt`,
          mimeType: "text/plain",
          fileSizeBytes: degSize,
          storageKey: `sample-${prof.slug}-degree.txt`,
          status: prof.verificationStatus === "APPROVED" ? "VERIFIED" : "PENDING",
        },
        {
          type: "IDENTITY_PROOF",
          title: "Government Photo ID (Redacted Sample)",
          fileName: `sample-${prof.slug}-id.txt`,
          mimeType: "text/plain",
          fileSizeBytes: idSize,
          storageKey: `sample-${prof.slug}-id.txt`,
          status: prof.verificationStatus === "APPROVED" ? "VERIFIED" : "PENDING",
        },
      ];

      if (prof.isRciRegistered && prof.rciNumber) {
        const rciSize = await ensureSampleCredentialFile(`sample-${prof.slug}-rci.txt`, `${prof.fullName} — RCI Certificate (${prof.rciNumber})`);
        credsToCreate.push({
          type: "RCI_CERTIFICATE",
          title: "RCI Central Rehabilitation Register Certificate",
          registrationNumber: prof.rciNumber,
          yearOfCompletion: 2020,
          fileName: `sample-${prof.slug}-rci.txt`,
          mimeType: "text/plain",
          fileSizeBytes: rciSize,
          storageKey: `sample-${prof.slug}-rci.txt`,
          status: prof.verificationStatus === "APPROVED" ? "VERIFIED" : "PENDING",
        });
      }

      await prisma.user.create({
        data: {
          role: "PROFESSIONAL",
          name: prof.fullName,
          email: prof.email,
          phone: prof.phone,
          passwordHash: defaultPasswordHash,
          emailVerified: true,
          phoneVerified: true,
          isActive: true,
          professionalProfile: {
            create: {
              slug: prof.slug,
              fullName: prof.fullName,
              designation: prof.designation,
              avatarUrl: prof.avatarUrl,
              experienceYears: prof.experienceYears,
              qualificationSummary: prof.qualificationSummary,
              bio: prof.bio,
              therapeuticApproach: prof.therapeuticApproach,
              languages: JSON.stringify(prof.languages),
              specialties: JSON.stringify(prof.specialties),
              city: prof.city,
              officeAddress: prof.officeAddress,
              doorstepCoverage: JSON.stringify(prof.doorstepCoverage),
              isRciRegistered: prof.isRciRegistered,
              rciNumber: prof.rciNumber,
              startingFeeInINR: prof.startingFeeInINR,
              nextAvailableSlot: prof.nextAvailableSlot,
              verificationStatus: prof.verificationStatus,
              adminReviewNote: prof.adminReviewNote ?? null,
              verifiedAt: prof.verificationStatus === "APPROVED" ? new Date() : null,
              verifiedByAdminId: prof.verificationStatus === "APPROVED" ? admin.id : null,
              isSampleProfile: prof.isSampleProfile,
              services: {
                create: prof.services.map((s) => ({
                  mode: s.mode,
                  title: s.title,
                  durationMinutes: s.durationMinutes,
                  feeInINR: s.feeInINR,
                  description: s.description,
                  availableDays: JSON.stringify(s.availableDays),
                })),
              },
              credentials: {
                create: credsToCreate,
              },
            },
          },
        },
      });
    }
  }

  // 4. Seed Default Commission Rule (20% Platform Fee)
  const existingRule = await prisma.commissionRule.findFirst({
    where: { isDefault: true },
  });
  if (!existingRule) {
    await prisma.commissionRule.create({
      data: {
        name: "Platform Standard Commission",
        commissionPercent: 20,
        isDefault: true,
        isActive: true,
      },
    });
  }

  // 5. Seed Weekly Availability Rules for approved professionals if empty
  const approvedProfs = await prisma.professionalProfile.findMany({
    where: { verificationStatus: "APPROVED" },
    include: { availabilityRules: true },
  });
  for (const p of approvedProfs) {
    if (p.availabilityRules.length === 0) {
      await prisma.availabilityRule.createMany({
        data: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(
          (day) => ({
            professionalId: p.id,
            dayOfWeek: day,
            startTime: "10:00",
            endTime: "19:00",
            slotDurationMinutes: 50,
            bufferMinutes: 10,
            modes: JSON.stringify(["ONLINE_VIDEO", "CALL", "IN_OFFICE"]),
            isActive: true,
          })
        ),
      });
    }
  }

  // 6. Seed initial sample booking, payment, ledger & audit log if empty
  const existingBooking = await prisma.booking.findUnique({
    where: { bookingRef: "MMS-2026-9481" },
  });
  const ananyaProf = await prisma.professionalProfile.findUnique({
    where: { slug: "dr-ananya-sen" },
  });
  if (!existingBooking && ananyaProf) {
    const gross = 1500;
    const pct = 20;
    const platformShare = Math.round((gross * pct) / 100);
    const profShare = gross - platformShare;

    const booking = await prisma.booking.create({
      data: {
        bookingRef: "MMS-2026-9481",
        customerId: customer.id,
        professionalId: ananyaProf.id,
        mode: "ONLINE_VIDEO",
        scheduledDate: "2026-12-08",
        scheduledTime: "3:30 PM",
        durationMinutes: 50,
        feeInINR: gross,
        concernCategory: "Workplace Stress & Burnout",
        meetingLink: "https://meet.mindmoneysoul.in/session/mms-2026-9481",
        status: "CONFIRMED",
        statusHistory: {
          create: {
            toStatus: "CONFIRMED",
            changedBy: customer.id,
            reason: "Initial sample session scheduled.",
          },
        },
        payment: {
          create: {
            gateway: "SANDBOX",
            gatewayOrderId: "order_sample_9481",
            gatewayPaymentId: "pay_sample_9481",
            idempotencyKey: "seed-mms-2026-9481",
            amountInINR: gross,
            currency: "INR",
            status: "CAPTURED",
            webhookVerified: true,
          },
        },
        ledgerEntries: {
          create: {
            professionalId: ananyaProf.id,
            entryType: "SESSION_EARNING",
            grossAmountInINR: gross,
            commissionPercent: pct,
            platformShareInINR: platformShare,
            professionalShareInINR: profShare,
          },
        },
      },
    });

    await prisma.notification.create({
      data: {
        userId: customer.id,
        channel: "IN_APP",
        title: "Session Confirmed",
        body: `Your Online Video appointment (${booking.bookingRef}) with Dr. Ananya Sen is confirmed for 2026-12-08 at 3:30 PM.`,
        category: "BOOKING",
      },
    });
  }

  const auditCount = await prisma.adminAuditLog.count();
  if (auditCount === 0 && ananyaProf) {
    await prisma.adminAuditLog.create({
      data: {
        actorUserId: admin.id,
        actorEmail: admin.email || adminEmail,
        action: "SEED_INITIALIZATION",
        targetType: "SYSTEM",
        targetId: ananyaProf.id,
        summary: "Initialized verification portal and seeded sample verified & pending practitioner records.",
      },
    });
  }

  console.log("Seed completed successfully.");
  console.log(`Admin login: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
