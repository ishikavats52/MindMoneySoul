import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

function loadDotEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadDotEnv();

const region = process.env.AWS_REGION || "ap-south-1";
const tableName = process.env.DYNAMODB_TABLE_NAME || "MindMoneySoul";
const bucketName = process.env.AWS_S3_BUCKET || "";

const ddbClient = new DynamoDBClient({
  region,
  ...(process.env.DYNAMODB_ENDPOINT ? { endpoint: process.env.DYNAMODB_ENDPOINT } : {}),
});
const ddb = DynamoDBDocumentClient.from(ddbClient, {
  marshallOptions: { removeUndefinedValues: true },
});
const s3 = bucketName ? new S3Client({ region }) : null;

function newId() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 24);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function put(item) {
  await ddb.send(new PutCommand({ TableName: tableName, Item: item }));
}

async function findByEmail(email) {
  const res = await ddb.send(
    new QueryCommand({
      TableName: tableName,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk",
      ExpressionAttributeValues: { ":pk": `EMAIL#${email.toLowerCase()}` },
      Limit: 1,
    })
  );
  return res.Items?.[0] ?? null;
}

async function ensureSampleCredentialFile(fileName, title) {
  const content = `MindMoneySoul Prototype Verification Document\nDocument: ${title}\nStatus: Sample file for Admin review preview only.\n`;
  const buf = Buffer.from(content, "utf8");

  if (s3 && bucketName) {
    const s3Key = `credentials/${fileName}`;
    await s3.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: s3Key,
        Body: buf,
        ContentType: "text/plain",
        ServerSideEncryption: "AES256",
      })
    );
    return { size: buf.length, s3Key };
  }

  const dir = path.join(process.cwd(), "storage", "credentials");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, fileName), buf);
  return { size: buf.length, s3Key: null };
}

async function main() {
  const now = new Date().toISOString();
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@mindmoneysoul.in").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@MindMoneySoul2026";

  // 1. Seed Super Admin
  const existingAdmin = await findByEmail(adminEmail);
  const adminId = existingAdmin?.id || newId();
  await put({
    PK: `USER#${adminId}`,
    SK: "META",
    GSI1PK: `EMAIL#${adminEmail}`,
    GSI1SK: `USER#${adminId}`,
    GSI2PK: "ROLE#SUPER_ADMIN",
    GSI2SK: `${now}#${adminId}`,
    id: adminId,
    role: "SUPER_ADMIN",
    name: "Platform Compliance Lead",
    email: adminEmail,
    phone: null,
    passwordHash: hashPassword(adminPassword),
    emailVerified: true,
    phoneVerified: false,
    isActive: true,
    createdAt: existingAdmin?.createdAt || now,
    updatedAt: now,
  });

  // 2. Seed Sample Customer
  let customer = await findByEmail("rahul.mehta@example.com");
  if (!customer) {
    const custId = newId();
    customer = {
      PK: `USER#${custId}`,
      SK: "META",
      GSI1PK: "EMAIL#rahul.mehta@example.com",
      GSI1SK: `USER#${custId}`,
      GSI2PK: "ROLE#CUSTOMER",
      GSI2SK: `${now}#${custId}`,
      id: custId,
      role: "CUSTOMER",
      name: "Rahul Mehta",
      email: "rahul.mehta@example.com",
      phone: "+919876543210",
      emailVerified: true,
      phoneVerified: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    await put(customer);
    await put({ PK: "PHONE#+919876543210", SK: "USER_REF", userId: custId });
    await put({
      PK: `USER#${custId}`,
      SK: "CUSTOMER_PROFILE",
      id: newId(),
      userId: custId,
      ageConfirmed: true,
      preferredLanguage: "English",
      city: "Bengaluru",
      timezone: "Asia/Kolkata",
      preferredGender: null,
      preferredMode: "ONLINE_VIDEO",
      budgetMaxInINR: 1800,
      communicationStyle: "Structured & collaborative",
      concernCategories: JSON.stringify(["Workplace Stress & Burnout", "Anxiety & Overwhelm"]),
      concernSummaryPrivate: null,
      onboardingCompleted: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  // 3. Seed Demo Practitioners
  const demoProfessionals = [
    {
      email: "ananya.sen@example.com",
      phone: "+919811100001",
      slug: "dr-ananya-sen",
      fullName: "Dr. Ananya Sen",
      designation: "Clinical Psychologist",
      gender: "Woman",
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
      services: [
        { mode: "ONLINE_VIDEO", title: "Online Video Therapy", durationMinutes: 50, feeInINR: 1500, description: "Confidential 1-on-1 video session via secure end-to-end encrypted connection.", availableDays: ["Monday", "Wednesday", "Friday"] },
        { mode: "IN_OFFICE", title: "In-Clinic Consultation", durationMinutes: 50, feeInINR: 2000, description: "In-person session at Indiranagar Clinical Practice, Bengaluru.", availableDays: ["Tuesday", "Thursday"] },
      ],
    },
    {
      email: "rohit.sharma@example.com",
      phone: "+919811100002",
      slug: "rohit-sharma",
      fullName: "Rohit Sharma",
      designation: "Counselling Psychologist",
      gender: "Man",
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
      services: [
        { mode: "CALL", title: "Counselling on Call (Audio)", durationMinutes: 45, feeInINR: 900, description: "Discreet audio consultation without video requirements.", availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Saturday"] },
        { mode: "ONLINE_VIDEO", title: "Online Video Counselling", durationMinutes: 50, feeInINR: 1200, description: "Deep-dive video session tailored to relationship & emotional wellness.", availableDays: ["Monday", "Wednesday", "Saturday"] },
      ],
    },
    {
      email: "priya.vasudevan@example.com",
      phone: "+919811100003",
      slug: "priya-vasudevan",
      fullName: "Priya Vasudevan",
      designation: "Clinical Psychologist",
      gender: "Woman",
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
      services: [
        { mode: "ONLINE_VIDEO", title: "Online Video Therapy", durationMinutes: 50, feeInINR: 1400, description: "Secure digital consultation from anywhere in India.", availableDays: ["Tuesday", "Wednesday", "Thursday"] },
        { mode: "DOORSTEP", title: "Doorstep Home Consultation", durationMinutes: 60, feeInINR: 2500, description: "Dedicated in-home consultation for eligible clients in Chennai.", availableDays: ["Saturday", "Sunday"] },
      ],
    },
    {
      email: "farhan.akhtar@example.com",
      phone: "+919811100004",
      slug: "dr-farhan-akhtar-clin",
      fullName: "Dr. Farhan Akhtar",
      designation: "Clinical Psychologist",
      gender: "Man",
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
      services: [
        { mode: "ONLINE_VIDEO", title: "Online Video Psychotherapy", durationMinutes: 50, feeInINR: 2000, description: "High-confidentiality clinical psychotherapy.", availableDays: ["Monday", "Wednesday", "Thursday"] },
        { mode: "IN_OFFICE", title: "In-Clinic Bandra Consultation", durationMinutes: 50, feeInINR: 2500, description: "Bandra West Private Practice, Mumbai.", availableDays: ["Tuesday", "Saturday"] },
      ],
    },
    {
      email: "kavita.menon@example.com",
      phone: "+919811100005",
      slug: "kavita-menon",
      fullName: "Kavita Menon",
      designation: "Psychotherapist",
      gender: "Woman",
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
      services: [
        { mode: "CALL", title: "Telephone Therapy Session", durationMinutes: 45, feeInINR: 1000, description: "Supportive voice-based reflection and grounding.", availableDays: ["Tuesday", "Wednesday", "Friday"] },
        { mode: "ONLINE_VIDEO", title: "Online Video Therapy", durationMinutes: 50, feeInINR: 1300, description: "Expressive and dialogue-based online care.", availableDays: ["Monday", "Thursday", "Saturday"] },
      ],
    },
    {
      email: "meera.krishnan@example.com",
      phone: "+919811100006",
      slug: "meera-krishnan",
      fullName: "Meera Krishnan",
      designation: "Clinical Psychologist",
      gender: "Woman",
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
      services: [
        { mode: "ONLINE_VIDEO", title: "Online Video Therapy", durationMinutes: 50, feeInINR: 1400, description: "Confidential online video psychotherapy.", availableDays: ["Monday", "Tuesday", "Thursday", "Saturday"] },
      ],
    },
    {
      email: "arjun.deshmukh@example.com",
      phone: "+919811100007",
      slug: "arjun-deshmukh",
      fullName: "Arjun Deshmukh",
      designation: "Counselling Psychologist",
      gender: "Man",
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
      services: [
        { mode: "CALL", title: "Counselling on Call", durationMinutes: 45, feeInINR: 1000, description: "Voice-only supportive session.", availableDays: ["Wednesday", "Friday", "Saturday"] },
      ],
    },
  ];

  const defaultPassHash = hashPassword("Therapist@2026");

  for (const prof of demoProfessionals) {
    const existing = await findByEmail(prof.email);
    if (existing) continue;

    const userId = newId();
    const profId = newId();

    await put({
      PK: `USER#${userId}`,
      SK: "META",
      GSI1PK: `EMAIL#${prof.email}`,
      GSI1SK: `USER#${userId}`,
      GSI2PK: "ROLE#PROFESSIONAL",
      GSI2SK: `${now}#${userId}`,
      id: userId,
      role: "PROFESSIONAL",
      name: prof.fullName,
      email: prof.email,
      phone: prof.phone,
      passwordHash: defaultPassHash,
      emailVerified: true,
      phoneVerified: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
    await put({ PK: `PHONE#${prof.phone}`, SK: "USER_REF", userId });
    await put({ PK: `USER#${userId}`, SK: "PROF_REF", professionalId: profId });

    await put({
      PK: `PROF#${profId}`,
      SK: "META",
      GSI1PK: `SLUG#${prof.slug}`,
      GSI1SK: `PROF#${profId}`,
      GSI2PK: `PROF_STATUS#${prof.verificationStatus}`,
      GSI2SK: `${now}#${profId}`,
      id: profId,
      userId,
      slug: prof.slug,
      fullName: prof.fullName,
      designation: prof.designation,
      gender: prof.gender,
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
      privateHomeAddress: null,
      isRciRegistered: prof.isRciRegistered,
      rciNumber: prof.rciNumber,
      startingFeeInINR: prof.startingFeeInINR,
      nextAvailableSlot: prof.nextAvailableSlot,
      commissionOverridePercent: null,
      verificationStatus: prof.verificationStatus,
      adminReviewNote: prof.adminReviewNote || null,
      verifiedAt: prof.verificationStatus === "APPROVED" ? now : null,
      verifiedByAdminId: prof.verificationStatus === "APPROVED" ? adminId : null,
      isSampleProfile: true,
      isUserActive: true,
      createdAt: now,
      updatedAt: now,
    });

    for (const svc of prof.services) {
      const svcId = newId();
      await put({
        PK: `PROF#${profId}`,
        SK: `SERVICE#${svcId}`,
        id: svcId,
        professionalId: profId,
        mode: svc.mode,
        title: svc.title,
        durationMinutes: svc.durationMinutes,
        feeInINR: svc.feeInINR,
        description: svc.description,
        availableDays: JSON.stringify(svc.availableDays),
        isActive: true,
      });
    }

    const deg = await ensureSampleCredentialFile(
      `sample-${prof.slug}-degree.txt`,
      `${prof.fullName} - Degree Certificate`
    );
    const idDoc = await ensureSampleCredentialFile(
      `sample-${prof.slug}-id.txt`,
      `${prof.fullName} - Government ID`
    );
    const creds = [
      {
        id: newId(),
        type: "DEGREE",
        title: prof.qualificationSummary,
        registrationNumber: null,
        fileName: `sample-${prof.slug}-degree.txt`,
        size: deg.size,
        s3Key: deg.s3Key,
      },
      {
        id: newId(),
        type: "IDENTITY_PROOF",
        title: "Government Photo ID (Redacted Sample)",
        registrationNumber: null,
        fileName: `sample-${prof.slug}-id.txt`,
        size: idDoc.size,
        s3Key: idDoc.s3Key,
      },
    ];

    if (prof.isRciRegistered && prof.rciNumber) {
      const rci = await ensureSampleCredentialFile(
        `sample-${prof.slug}-rci.txt`,
        `${prof.fullName} - RCI Certificate (${prof.rciNumber})`
      );
      creds.push({
        id: newId(),
        type: "RCI_CERTIFICATE",
        title: "RCI Central Rehabilitation Register Certificate",
        registrationNumber: prof.rciNumber,
        fileName: `sample-${prof.slug}-rci.txt`,
        size: rci.size,
        s3Key: rci.s3Key,
      });
    }

    for (const c of creds) {
      await put({
        PK: `PROF#${profId}`,
        SK: `CRED#${c.id}`,
        GSI1PK: `CRED#${c.id}`,
        GSI1SK: "META",
        id: c.id,
        professionalId: profId,
        userId,
        type: c.type,
        title: c.title,
        institution: "Accredited Indian University",
        registrationNumber: c.registrationNumber,
        yearOfCompletion: 2019,
        fileName: c.fileName,
        mimeType: "text/plain",
        fileSizeBytes: c.size,
        storageKey: c.fileName,
        s3Key: c.s3Key,
        status: prof.verificationStatus === "APPROVED" ? "VERIFIED" : "PENDING",
        reviewNote: null,
        createdAt: now,
        updatedAt: now,
      });
    }

    if (prof.verificationStatus === "APPROVED") {
      for (const day of ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]) {
        const ruleId = newId();
        await put({
          PK: `PROF#${profId}`,
          SK: `RULE#${ruleId}`,
          id: ruleId,
          professionalId: profId,
          dayOfWeek: day,
          startTime: "10:00",
          endTime: "19:00",
          slotDurationMinutes: 50,
          bufferMinutes: 10,
          modes: JSON.stringify(prof.services.map((s) => s.mode)),
          isActive: true,
        });
      }
    }
  }

  // 4. Default Commission Rule (20%)
  await put({
    PK: "CONFIG#COMMISSION",
    SK: "DEFAULT",
    id: "default-commission",
    name: "Standard Platform Fee",
    professionalId: null,
    professionalName: null,
    commissionPercent: 20,
    isDefault: true,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  console.log("DynamoDB + S3 seed complete.");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
