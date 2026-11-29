/**
 * SITE CONTENT — single source of truth for the words on the portfolio.
 *
 * Everything in this file is plain data: edit the text between the quotes and
 * the website updates. No JSX, class names or animation code needs to change.
 *
 * Structure of the page (client/src/pages/home.tsx renders it in this order):
 *   hero → marquee → 01 philosophy → 02 how I work → 03 selected impact
 *   → 04 career journey → 05 education / 06 certifications & skills
 *   → 07 beyond the resume → 08 next conversation
 */

/** One job title held inside a single company (used for promotions). */
export type ExperienceRole = { title: string; period: string; promoted?: boolean };

/** One career entry. Use `role` for a single title, or `roles` for a promotion history. */
export type Experience = {
  company: string;
  period: string;
  note: string;
} & (
  | { role: string; roles?: never }
  | { role?: never; roles: ExperienceRole[] }
);

/** [step number, short title, one-line description] */
export type ProcessStep = readonly [number: string, title: string, description: string];

/** [big number, caption underneath] */
export type ImpactStat = readonly [value: string, label: string];

export type EducationEntry = { qualification: string; institution: string; detail: string };

export type ContactLink = {
  label: string;
  href: string;
  icon: "mail" | "phone" | "linkedin";
  /** Opens in a new tab when true (used for LinkedIn). */
  external?: boolean;
};

/** Contact details — used by the closing section and the CTA buttons. */
export const profile = {
  email: "2504amit@gmail.com",
  phone: { label: "+91 90751 40431", href: "tel:+919075140431" },
  linkedin: {
    label: "linkedin.com/in/amit-dayanand-tamboli",
    href: "https://linkedin.com/in/amit-dayanand-tamboli",
  },
};

/** The scrolling strip under the hero. */
export const marqueeLine = "CONVERSATIONS — RELATIONSHIPS — CONVERSIONS — RESULTS —";

/** 04 / CAREER JOURNEY — newest first. */
export const experiences: Experience[] = [
  { company: "Solitario Lab Grown Limited", role: "Store Manager", period: "October 2026 – Present", note: "Leading store operations and customer experience in lab-grown jewellery." },
  {
    company: "Palmonas",
    period: "May 2025 – August 2026",
    roles: [
      { title: "Assistant Store Manager", period: "April 2026 – August 2026", promoted: true },
      { title: "Senior Sales Executive", period: "May 2025 – March 2026" },
    ],
    note: "Promoted from Senior Sales Executive to Assistant Store Manager, supporting customer experience and store operations.",
  },
  { company: "Urban Ladder – Reliance Retail", role: "Senior Design Consultant", period: "April 2024 – April 2025", note: "Guided residential and office customers through complete design journeys." },
  { company: "Studio Pepperfry", role: "Home Consultant", period: "April 2023 – February 2024", note: "Connected customers with considered home solutions through consultative selling." },
  { company: "Crafted Marbles", role: "Business Development Executive", period: "November 2022 – April 2023", note: "Handled lead generation, client meetings and end-to-end product conversations." },
  { company: "Riyyog", role: "Social Media Marketing Intern", period: "August 2022 – November 2023", note: "Supported social media marketing and audience-facing communication." },
  { company: "Retailio", role: "Client Relationship Executive", period: "September 2021 – August 2022", note: "Built the foundations of customer relationship management and follow-up." },
];

/** 02 / HOW I WORK — the five clickable steps. */
export const process: ProcessStep[] = [
  ["01", "UNDERSTAND", "Listen before selling."],
  ["02", "CONNECT", "Build trust before pushing."],
  ["03", "SOLVE", "Identify the right solution for the actual need."],
  ["04", "CONVERT", "Turn confidence into action."],
  ["05", "DELIVER", "Create an experience worth returning to."],
];

/** 03 / SELECTED IMPACT — the counters animate from zero to these values. */
export const impact: ImpactStat[] = [
  ["19L+", "Highest monthly personal sales"],
  ["30L+", "Gold sales generated in less than 12 months"],
  ["1CR+", "Demi-fine jewellery sales contribution"],
  ["7.9L", "Highest single bill at Urban Ladder"],
  ["25L", "Highest monthly sales at Pepperfry"],
];

/** 05 / EDUCATION — newest first. */
export const education: EducationEntry[] = [
  { qualification: "PG DIPLOMA IN MANAGEMENT, MARKETING", institution: "Welingkar", detail: "2023 – Ongoing" },
  { qualification: "BACHELOR OF MANAGEMENT STUDIES, MARKETING", institution: "R.A.D.A.V. College Mumbai", detail: "Completed 2023" },
  { qualification: "JUNIOR COLLEGE (12TH)", institution: "K.V.K Sarvajanik Jr. College", detail: "Commerce (HSC) · Completed 2020" },
  { qualification: "SCHOOL (10TH)", institution: "Shivneri School", detail: "SSC" },
];

/** 06 / CERTIFICATIONS & SKILLS — grouped by heading. */
export const certifications: Record<string, string[]> = {
  MARKETING: ["Google Fundamentals of Digital Marketing", "IIDE Digital Marketing Fundamentals", "Udemy Instagram Marketing"],
  TECHNOLOGY: ["CompTIA Certified Network Administrator", "CompTIA IT Fundamentals", "Certified Secure Computer User"],
  "PROBLEM SOLVING": ["Udemy Design Thinking"],
};

/** 06 / AREAS OF EXPERTISE — shown as small tags. */
export const expertise: string[] = ["Retail Operations", "Store Management", "Sales", "Business Development", "Customer Relationship Management", "Customer Experience", "Consultative Selling", "Upselling & Cross-selling", "Visual Merchandising", "Team Coordination", "Digital Marketing"];

/** 08 / NEXT CONVERSATION — the three contact links under the buttons. */
export const contactLinks: ContactLink[] = [
  { label: profile.email, href: `mailto:${profile.email}`, icon: "mail" },
  { label: profile.phone.label, href: profile.phone.href, icon: "phone" },
  { label: profile.linkedin.label, href: profile.linkedin.href, icon: "linkedin", external: true },
];
