export interface VerifiedTelegramChannel {
  id: string;
  examId: string;
  subjectId?: string;
  name: string;
  provider: string;
  url: string;
  description: string;
  isOfficial: boolean;
  verified: true;
  isPublic: true;
  verifiedAt: string;
  verificationSourceUrl: string;
}

export const telegramVerifiedAt = "2026-11-15";

// Links are listed only where both the public Telegram page and a first-party/credible
// educator source were inspected. Student submissions are kept separate and never appear here.
export const verifiedTelegramChannels: VerifiedTelegramChannel[] = [
  {
    id: "jee-allen-official",
    examId: "jee-main",
    name: "ALLEN JEE Official",
    provider: "ALLEN Career Institute",
    url: "https://t.me/ALLENJEEofficial",
    description: "Official ALLEN channel for JEE Main aspirants.",
    isOfficial: true,
    verified: true,
    isPublic: true,
    verifiedAt: telegramVerifiedAt,
    verificationSourceUrl: "https://t.me/s/allencareerinstitute_official",
  },
  {
    id: "neet-prateek-jain-physics",
    examId: "neet-ug",
    subjectId: "physics",
    name: "Prateek Jain · NEET Physics",
    provider: "Prateek Jain · NEET Physics educator",
    url: "https://t.me/NEET_PHYSICS",
    description: "Public physics study channel linked from the educator's NEET profile.",
    isOfficial: false,
    verified: true,
    isPublic: true,
    verifiedAt: telegramVerifiedAt,
    verificationSourceUrl: "https://unacademy.com/content/neet-ug/prateek-jain/",
  },
  {
    id: "upsc-iasbaba-current-affairs",
    examId: "upsc-cse",
    name: "IASbaba Official · Current Affairs",
    provider: "IASbaba",
    url: "https://t.me/IASbabaOfficialAccount",
    description: "UPSC and current-affairs updates linked by the education provider.",
    isOfficial: true,
    verified: true,
    isPublic: true,
    verifiedAt: telegramVerifiedAt,
    verificationSourceUrl: "https://iasbaba.com/2026/10/current-affairs-ias-upsc-revamped-current-affairs-magazine-august-2026/",
  },
  {
    id: "upsc-sarrthi-ias",
    examId: "upsc-cse",
    name: "Sarrthi IAS",
    provider: "Sarrthi IAS",
    url: "https://t.me/SarrthiMentorship",
    description: "Public UPSC preparation and mentorship resources from Sarrthi IAS.",
    isOfficial: true,
    verified: true,
    isPublic: true,
    verifiedAt: telegramVerifiedAt,
    verificationSourceUrl: "https://sarrthiias.com/",
  },
  {
    id: "ssc-the-pundits",
    examId: "ssc-cgl",
    name: "The Pundits · SSC exams",
    provider: "The Pundits",
    url: "https://t.me/ThePundits_Official",
    description: "SSC-focused study guidance and practice material from the linked educator brand.",
    isOfficial: true,
    verified: true,
    isPublic: true,
    verifiedAt: telegramVerifiedAt,
    verificationSourceUrl: "https://www.thepunditsofficial.com/",
  },
  {
    id: "coding-learn-code-durgesh",
    examId: "coding-foundations",
    subjectId: "programming",
    name: "Learn Code With Durgesh",
    provider: "Durgesh Kumar Tiwari · coding educator",
    url: "https://t.me/learncodewithdurgesh",
    description: "Public programming and DSA-learning channel linked from the educator's own site.",
    isOfficial: false,
    verified: true,
    isPublic: true,
    verifiedAt: telegramVerifiedAt,
    verificationSourceUrl: "https://www.learncodewithdurgesh.com/",
  },
];

export function filterVerifiedTelegram(examId?: string, subjectId?: string): VerifiedTelegramChannel[] {
  return verifiedTelegramChannels.filter(link =>
    link.verified && link.isPublic && (!examId || link.examId === examId) && (!subjectId || !link.subjectId || link.subjectId === subjectId),
  );
}
