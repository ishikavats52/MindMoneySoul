import {
  ConcernCategory,
  ProfessionalProfile,
  AppointmentRecord,
  Article,
  FAQItem,
  TestimonialItem,
} from "@/types";

export const MOCK_DATA_DISCLAIMER =
  "Sample data for prototype & UI validation only. No fabricated credentials or fake reviews are presented as genuine.";

export const MOCK_CONCERN_CATEGORIES: ConcernCategory[] = [
  {
    id: "concern-1",
    name: "Anxiety & Overwhelm",
    slug: "anxiety-and-overwhelm",
    shortDescription: "Techniques for persistent worry, panic sensations, social hesitation, and racing thoughts.",
    longDescription:
      "Anxiety is a natural nervous system response that can become exhausting when it remains constantly activated. Our verified clinical psychologists and therapists help you identify trigger patterns, cultivate nervous system grounding, and practice Cognitive Behavioral Therapy (CBT) exercises to regain calm confidence in your daily rhythm.",
    iconName: "Wind",
    popular: true,
    commonExperiences: [
      "Physical tension, chest tightness, or racing pulse",
      "Overthinking upcoming social or workplace interactions",
      "Difficulty falling asleep due to an active mind",
      "Anticipatory worry about health, finances, or family",
    ],
    evidenceApproaches: [
      "Cognitive Behavioral Therapy (CBT)",
      "Mindfulness-Based Stress Reduction (MBSR)",
      "Somatic Regulation & Diaphragmatic Breathwork",
    ],
  },
  {
    id: "concern-2",
    name: "Workplace Stress & Burnout",
    slug: "workplace-stress-burnout",
    shortDescription: "Navigate career pressures, boundary fatigue, executive stress, and professional exhaustion.",
    longDescription:
      "Modern professional life in Indian metros often blurs work-life boundaries, resulting in emotional detachment, chronic fatigue, and imposter syndrome. Work with specialized psychologists who understand high-pressure corporate, startup, and creative environments.",
    iconName: "Briefcase",
    popular: true,
    commonExperiences: [
      "Feeling drained even after a full weekend of rest",
      "Dread or paralysis when reviewing emails and deadlines",
      "Cynicism or detachment toward projects you once enjoyed",
      "Guilt around logging off or saying no to additional demands",
    ],
    evidenceApproaches: [
      "Acceptance & Commitment Therapy (ACT)",
      "Assertive Boundary Design",
      "Pacing & Neuro-restorative Scheduling",
    ],
  },
  {
    id: "concern-3",
    name: "Relationship & Family Harmony",
    slug: "relationship-family-harmony",
    shortDescription: "Constructive communication, inter-generational boundary setting, and relationship transitions.",
    longDescription:
      "From marital communication and dating anxieties to navigating joint-family expectations in India, our relationship therapists provide an empathetic, non-judgmental space to express difficult feelings and build healthy, mutual boundaries.",
    iconName: "HeartHandshake",
    popular: true,
    commonExperiences: [
      "Repetitive arguments that feel unresolved and circular",
      "Struggling to balance spouse priorities with extended family expectations",
      "Fear of emotional vulnerability or abandonment",
      "Navigating separation, divorce, or major life partnerships",
    ],
    evidenceApproaches: [
      "Emotionally Focused Therapy (EFT)",
      "Non-Violent Communication Frameworks",
      "Systemic Family Systems Insights",
    ],
  },
  {
    id: "concern-4",
    name: "Low Mood & Depression",
    slug: "low-mood-depression",
    shortDescription: "Gentle evidence-based support through periods of persistent sadness, emptiness, and low energy.",
    longDescription:
      "Depression is not personal failure; it is an emotional and biochemical weight that deserves gentle, structured support. Our RCI-registered clinical psychologists collaborate with you on behavioral activation, self-compassion, and practical micro-steps toward renewed meaning.",
    iconName: "SunMedium",
    popular: true,
    commonExperiences: [
      "Persistent feeling of numbness, heaviness, or emptiness",
      "Loss of interest in hobbies, music, or connecting with friends",
      "Disrupted appetite or irregular sleep patterns",
      "A harsh inner critic criticizing your productivity",
    ],
    evidenceApproaches: [
      "Behavioral Activation (BA)",
      "Interpersonal Psychotherapy (IPT)",
      "Compassion-Focused Therapy (CFT)",
    ],
  },
  {
    id: "concern-5",
    name: "Grief, Loss & Major Life Shifts",
    slug: "grief-loss-life-shifts",
    shortDescription: "A compassionate space to honor grief, bereavement, relocation, and personal transitions.",
    longDescription:
      "Grief arrives on its own schedule. Whether you are mourning the passing of a parent, ending a long-term relationship, or adapting to relocation across cities, therapy provides a private, unhurried container to process your feelings without expectation.",
    iconName: "Feather",
    popular: false,
    commonExperiences: [
      "Waves of sudden emotional sorrow triggered by memories",
      "Feeling isolated because peers expect you to 'move on'",
      "Confusion around identity following major life transitions",
      "Guilt or regret surrounding unspoken words",
    ],
    evidenceApproaches: [
      "Dual Process Model of Bereavement",
      "Narrative & Meaning Reconstruction",
      "Trauma-Informed Holding",
    ],
  },
  {
    id: "concern-6",
    name: "Self-Worth & Body Image",
    slug: "self-worth-body-image",
    shortDescription: "Untangle inner criticism, cultivate authentic self-compassion, and build grounded confidence.",
    longDescription:
      "Break free from societal comparison, body scrutiny, and perfectionism. Work with empathetic therapists to untangle internalized standards and cultivate unconditional self-respect.",
    iconName: "Sparkles",
    popular: false,
    commonExperiences: [
      "Constantly comparing yourself to colleagues and social feeds",
      "Hyper-fixation on physical appearance or weight",
      "Difficulty accepting compliments or feeling worthy of care",
      "People-pleasing behaviors driven by fear of rejection",
    ],
    evidenceApproaches: [
      "Compassion-Focused Therapy (CFT)",
      "Cognitive Restructuring",
      "Body Neutrality Practices",
    ],
  },
];

export const MOCK_PROFESSIONALS: ProfessionalProfile[] = [
  {
    id: "therapist-1",
    slug: "dr-ananya-sen",
    fullName: "Dr. Ananya Sen",
    title: "Clinical Psychologist",
    avatarUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    experienceYears: 11,
    qualificationSummary: "M.Phil Clinical Psychology (NIMHANS), Ph.D",
    languages: ["English", "Hindi", "Bengali"],
    city: "Bengaluru",
    verificationStatus: "APPROVED",
    isRciRegistered: true,
    rciNumber: "A19842-RCI",
    bio: "Specializing in Cognitive Behavioral Therapy (CBT) and Mindfulness-Based Cognitive Therapy for adults experiencing anxiety, mood disorders, and high-pressure career transitions in Bengaluru tech corridors.",
    therapeuticApproach: "Collaborative, evidence-informed, and paced to your emotional comfort without rushing.",
    specialties: ["Anxiety & Overwhelm", "Workplace Stress & Burnout", "Grief, Loss & Major Life Shifts"],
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
    reviewCount: 38,
    startingFee: 1500,
    nextAvailableSlot: "Tomorrow, 3:30 PM",
    officeAddress: "MindWell Clinic, 12th Main Rd, Indiranagar, Bengaluru, Karnataka 560038",
    doorstepCoverage: ["Indiranagar", "Koramangala", "HSR Layout"],
    isMock: true,
  },
  {
    id: "therapist-2",
    slug: "rohit-sharma",
    fullName: "Rohit Sharma",
    title: "Counselling Psychologist",
    avatarUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80",
    experienceYears: 7,
    qualificationSummary: "M.Sc Counselling Psychology, Certified Narrative Practitioner",
    languages: ["English", "Hindi", "Punjabi"],
    city: "New Delhi",
    verificationStatus: "APPROVED",
    isRciRegistered: false,
    bio: "Focuses on young adult identity, academic and workplace pressures, relational dynamics, and cultivating emotional resilience in South Delhi.",
    therapeuticApproach: "Humanistic, narrative, and non-judgmental dialogue grounded in active empathy.",
    specialties: ["Relationship & Family Harmony", "Workplace Stress & Burnout", "Self-Worth & Body Image"],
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
    reviewCount: 42,
    startingFee: 900,
    nextAvailableSlot: "Today, 6:00 PM",
    officeAddress: "Greater Kailash 1, New Delhi, 110048",
    isMock: true,
  },
  {
    id: "therapist-3",
    slug: "priya-vasudevan",
    fullName: "Priya Vasudevan",
    title: "Clinical Psychologist",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
    experienceYears: 9,
    qualificationSummary: "M.Phil Clinical Psychology, Rehabilitation Council of India (RCI)",
    languages: ["English", "Tamil", "Hindi"],
    city: "Chennai",
    verificationStatus: "APPROVED",
    isRciRegistered: true,
    rciNumber: "B33104-RCI",
    bio: "Specializing in adult psycho-diagnostics, somatic regulation, stress mitigation, and doorstep elderly care consultations across South Chennai.",
    therapeuticApproach: "Integrative trauma-informed practice combining DBT, CBT, and somatic grounding.",
    specialties: ["Anxiety & Overwhelm", "Grief, Loss & Major Life Shifts", "Low Mood & Depression"],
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
      {
        mode: "IN_OFFICE",
        title: "In-Clinic Consultation",
        durationMinutes: 50,
        feeInINR: 1800,
        description: "Adyar Wellness Studio, Chennai.",
        availableDays: ["Friday"],
      },
    ],
    reviewCount: 29,
    startingFee: 1400,
    nextAvailableSlot: "Wednesday, 11:00 AM",
    officeAddress: "Adyar Calm Center, Gandhi Nagar, Chennai, Tamil Nadu 600020",
    doorstepCoverage: ["Adyar", "Besant Nagar", "Thiruvanmiyur", "OMR"],
    isMock: true,
  },
  {
    id: "therapist-4",
    slug: "dr-farhan-akhtar-clin",
    fullName: "Dr. Farhan Akhtar",
    title: "Clinical Psychologist",
    avatarUrl: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80",
    experienceYears: 14,
    qualificationSummary: "M.Phil (CIP Ranchi), Ph.D Clinical Psychology, RCI Licensed",
    languages: ["English", "Hindi", "Urdu"],
    city: "Mumbai",
    verificationStatus: "APPROVED",
    isRciRegistered: true,
    rciNumber: "C14092-RCI",
    bio: "Extensive clinical experience addressing panic disorders, obsessive compulsive tendencies, and burnout in Mumbai executives and entrepreneurs.",
    therapeuticApproach: "Structured Cognitive Behavioral & Exposure Response Prevention frameworks.",
    specialties: ["Anxiety & Overwhelm", "Workplace Stress & Burnout", "Low Mood & Depression"],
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
    reviewCount: 51,
    startingFee: 2000,
    nextAvailableSlot: "Thursday, 4:00 PM",
    officeAddress: "Hill Road Practice, Bandra West, Mumbai, Maharashtra 400050",
    isMock: true,
  },
  {
    id: "therapist-5",
    slug: "kavita-menon",
    fullName: "Kavita Menon",
    title: "Psychotherapist",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
    experienceYears: 8,
    qualificationSummary: "M.A. Applied Psychology, Expressive Arts Therapy Diploma",
    languages: ["English", "Hindi", "Malayalam"],
    city: "Kochi",
    verificationStatus: "APPROVED",
    isRciRegistered: false,
    bio: "Gentle, creative, and somatic therapy focusing on body neutrality, grief, life milestones, and creative burnout.",
    therapeuticApproach: "Integrative arts, somatic exploration, and compassionate holding.",
    specialties: ["Self-Worth & Body Image", "Grief, Loss & Major Life Shifts", "Anxiety & Overwhelm"],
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
      {
        mode: "DOORSTEP",
        title: "Doorstep Consultation",
        durationMinutes: 60,
        feeInINR: 2200,
        description: "Home consultation in Ernakulam and Fort Kochi.",
        availableDays: ["Sunday"],
      },
    ],
    reviewCount: 31,
    startingFee: 1000,
    nextAvailableSlot: "Friday, 10:00 AM",
    doorstepCoverage: ["Ernakulam", "Kakkanad", "Fort Kochi"],
    isMock: true,
  },
];

export const MOCK_ARTICLES: Article[] = [
  {
    id: "art-1",
    slug: "navigating-quiet-burnout-in-indian-workplaces",
    title: "Navigating Quiet Burnout: How High Achievers Can Recognize Depletion",
    excerpt:
      "When professional fatigue doesn't look like a dramatic crash, but rather a slow fading of joy, emotional bandwidth, and connection.",
    content: `
### What Is Quiet Burnout?
Unlike acute exhaustion where you collapse into bed, quiet burnout manifests subtly in high-performing individuals. You continue meeting targets, attending stand-ups, and delivering projects, but the emotional cost escalates behind closed doors.

### Common Signs in the Indian Corporate Context
1. **The 'Always-On' Slack/WhatsApp Reflex:** Checking notifications late at night even when no critical deadline exists.
2. **Emotional Flatness:** Neither celebrating achievements nor feeling genuinely engaged in wins.
3. **Compassion Fatigue:** Feeling resentful when colleagues or family members ask for your emotional energy.
4. **Physical Rumblings:** Persistent digestive changes, jaw clenching, or shallow chest breathing during meetings.

### Small, Grounding Interventions
- **Boundary Anchors:** Establish a tangible ritual that signals the end of your workday, such as changing clothes or walking for ten minutes without your phone.
- **Micro-Pauses:** Take three physiological sighs (two quick inhales through the nose, one long slow exhale through the mouth) before answering demanding emails.
- **Therapeutic Dialogue:** Speaking with a neutral psychologist provides an objective mirror to untangle your authentic identity from productivity metrics.
    `,
    category: "Workplace Wellness",
    authorName: "Dr. Ananya Sen",
    authorRole: "Clinical Psychologist (NIMHANS M.Phil)",
    authorAvatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=150&q=80",
    readTimeMinutes: 5,
    publishedDate: "22 Nov 2026",
    coverImage: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80",
    tags: ["Burnout", "Career", "Mental Health", "Self-Care"],
    isMock: true,
  },
  {
    id: "art-2",
    slug: "difference-between-clinical-and-counselling-psychologists-india",
    title: "Clinical vs. Counselling Psychologists: Understanding Licensure in India",
    excerpt:
      "A transparent guide explaining Rehabilitation Council of India (RCI) licensure, clinical scope, and how to choose the right practitioner.",
    content: `
### Why Understanding Credentials Matters
Navigating mental healthcare in India can feel confusing when different titles are used interchangeably. Understanding the distinctions helps you select the care most suited to your needs.

### 1. Clinical Psychologists (RCI Licensed)
- **Education:** Completion of an intensive 2-year hospital-based M.Phil in Clinical Psychology from an RCI-recognized institution (such as NIMHANS, CIP Ranchi, or IBHAS).
- **Licensure:** Regulated by the Rehabilitation Council of India (RCI) with an assigned Central Rehabilitation Register (CRR) number.
- **Scope:** Qualified to perform formal psycho-diagnostics, psychological assessments (IQ, personality, neuro-cognitive), and clinical psychotherapy for conditions such as severe anxiety, depression, OCD, and mood disorders.

### 2. Counselling Psychologists
- **Education:** Master’s degree (M.A. or M.Sc.) in Counselling Psychology or Applied Psychology with supervised clinical hours.
- **Scope:** Specializes in daily life stressors, emotional processing, relationship conflict, career transitions, and personal growth.

### MindMoneySoul's Verification Standard
On MindMoneySoul, every practitioner’s credentials, degree certificates, and RCI registries are manually inspected before their profile is marked verified.
    `,
    category: "Care Guide",
    authorName: "Editorial & Clinical Standards Team",
    authorRole: "MindMoneySoul Advisory",
    authorAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    readTimeMinutes: 6,
    publishedDate: "15 Nov 2026",
    coverImage: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
    tags: ["RCI", "Clinical Psychology", "Licensure", "India"],
    isMock: true,
  },
  {
    id: "art-3",
    slug: "why-counselling-on-call-feels-safer-for-many",
    title: "Why Counselling on Call Feels Reassuringly Safe for First-Timers",
    excerpt:
      "How voice-only therapy reduces camera fatigue, preserves absolute visual discretion, and helps you speak without self-consciousness.",
    content: `
### The Power of Voice in Mental Health
For many individuals taking their first step into therapy, the thought of sitting in front of a camera or walking into a physical clinic can feel daunting. Voice-only consultations ('Counselling on Call') provide a gentle bridge.

### Benefits of Audio Sessions:
1. **Zero Camera Self-Consciousness:** You don't have to worry about lighting, room tidy-ness, or facial expressions.
2. **Deeper Somatic Focus:** Without visual distractions, both you and the therapist can tune deeply into cadence, sighs, and tone of voice.
3. **Discretion Anywhere:** Attend your session during a walk in the park or from the privacy of your own balcony.
    `,
    category: "Therapy Experience",
    authorName: "Rohit Sharma",
    authorRole: "Counselling Psychologist",
    authorAvatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&q=80",
    readTimeMinutes: 4,
    publishedDate: "10 Nov 2026",
    coverImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
    tags: ["On-Call", "Privacy", "Accessibility"],
    isMock: true,
  },
];

export const MOCK_FAQS: FAQItem[] = [
  {
    id: "faq-1",
    category: "General",
    question: "What is MindMoneySoul's role?",
    answer:
      "MindMoneySoul is an intermediary platform connecting you directly with verified, independent mental health practitioners across India. We provide discovery, transparent scheduling, and secure communication tools. We are not a hospital or emergency clinic, and our platform does not provide automated diagnoses.",
  },
  {
    id: "faq-2",
    category: "Verification & Privacy",
    question: "How are psychologists and counsellors verified?",
    answer:
      "Every practitioner undergoes manual credential vetting. For Clinical Psychologists, we verify their M.Phil credentials and official registration with the Rehabilitation Council of India (RCI). For counsellors, we verify government-recognized Master's degrees and supervised experience records before any profile becomes publicly bookable.",
  },
  {
    id: "faq-3",
    category: "Sessions & Modes",
    question: "What is the difference between On-Call, Video, Doorstep, and In-Office?",
    answer:
      "Counselling on Call is voice-only (ideal for maximum discretion without cameras). Online Video provides comprehensive visual telehealth from home. In-Office visits take place at private, quiet clinics in major metros. Doorstep Consultations provide compassionate in-home care in select coverage zones for elderly or mobility-assisted clients.",
  },
  {
    id: "faq-4",
    category: "Sessions & Modes",
    question: "Can I switch therapists if I don't feel the right connection?",
    answer:
      "Absolutely. Finding the right therapeutic fit is personal and essential to your progress. You have full freedom to browse other professionals, book single sessions, and select the person whose approach and language align with your comfort.",
  },
  {
    id: "faq-5",
    category: "Verification & Privacy",
    question: "Is my personal discussion private and confidential?",
    answer:
      "Yes. Your intake preferences and appointment bookings are encrypted. MindMoneySoul does NOT record or store audio or video therapy conversations. All sessions occur under the ethical confidentiality guidelines of Indian mental healthcare laws.",
  },
  {
    id: "faq-6",
    category: "Crisis & Safety",
    question: "What should I do if I or someone I know is in immediate crisis?",
    answer:
      "MindMoneySoul is strictly an appointment-based service and cannot respond to acute emergency crises. If you are experiencing suicidal thoughts, self-harm impulses, or severe distress, please immediately call India's 24/7 toll-free helpline Tele-MANAS at 14416 or KIRAN at 1800-599-0019, or visit the nearest hospital casualty department.",
  },
];

export const MOCK_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-1",
    clientAlias: "R. K., Product Manager",
    city: "Bengaluru",
    concernCategory: "Workplace Stress & Burnout",
    quote:
      "Being able to filter specifically for an RCI-registered psychologist who understands the relentless pressure of Bengaluru tech culture was invaluable. The voice-only on-call option gave me a safe, zero-pressure space to speak.",
    modeUsed: "CALL",
    therapistDesignation: "Counselling Psychologist",
    isPlaceholderSample: true,
  },
  {
    id: "test-2",
    clientAlias: "Meera S., Architect",
    city: "Delhi NCR",
    concernCategory: "Anxiety & Overwhelm",
    quote:
      "The platform didn't ask invasive questions before letting me browse. Seeing verified degree credentials and clear fee schedules without hidden surprises made me feel in total control.",
    modeUsed: "ONLINE_VIDEO",
    therapistDesignation: "Clinical Psychologist (RCI)",
    isPlaceholderSample: true,
  },
  {
    id: "test-3",
    clientAlias: "Sunil & Radhika",
    city: "Chennai",
    concernCategory: "Relationship Harmony",
    quote:
      "We appreciated the calm aesthetic of the platform and the non-judgmental guidance from our therapist. The booking was simple and the privacy felt respected throughout.",
    modeUsed: "IN_OFFICE",
    therapistDesignation: "Clinical Psychologist",
    isPlaceholderSample: true,
  },
];

export const MOCK_APPOINTMENTS: AppointmentRecord[] = [
  {
    id: "apt-101",
    bookingRef: "MMS-2026-9481",
    customerId: "cust-1",
    customerName: "Rahul M.",
    professionalId: "therapist-1",
    professionalName: "Dr. Ananya Sen",
    professionalAvatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    mode: "ONLINE_VIDEO",
    scheduledAt: "Tomorrow at 3:30 PM",
    durationMinutes: 50,
    feePaidInINR: 1500,
    status: "CONFIRMED",
    meetingLink: "https://meet.mindmoneysoul.com/secure/mms-2026-9481",
    concernCategory: "Workplace Stress & Burnout",
    notes: "Follow-up session on boundary-setting exercises.",
    isMock: true,
  },
  {
    id: "apt-102",
    bookingRef: "MMS-2026-8812",
    customerId: "cust-1",
    customerName: "Rahul M.",
    professionalId: "therapist-2",
    professionalName: "Rohit Sharma",
    professionalAvatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80",
    mode: "CALL",
    scheduledAt: "Completed 24 Nov 2026",
    durationMinutes: 45,
    feePaidInINR: 900,
    status: "COMPLETED",
    concernCategory: "Anxiety & Overwhelm",
    isMock: true,
  },
];
