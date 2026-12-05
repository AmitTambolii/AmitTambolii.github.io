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
/** One job title held inside a company — used when a career includes a promotion. */
export type ExperienceRole = {
  title: string;
  period: string;
  /** Marks the title the person was promoted into. */
  promoted?: boolean;
  /** Responsibility points belonging to this title only. */
  responsibilities: string[];
};

/** One career milestone. Use `role` + `highlights` for a single title, or `roles`
 *  for a promotion history where every title keeps its own responsibility points. */
export type Experience = {
  company: string;
  period: string;
  /** One-line description of this period. */
  summary: string;
} & (
  | { role: string; highlights: string[]; roles?: never }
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

/** 04 / CAREER JOURNEY — oldest first, so the journey reads forward in time and
 *  Palmonas, the current chapter, closes the sequence. */
export const experiences: Experience[] = [
  {
    company: "Retailio",
    period: "September 2021 – August 2022",
    role: "Client Relationship Executive",
    summary: "Built the foundations of customer relationship management, revenue support and customer service operations.",
    highlights: [
      "Managed incoming calls, emails and messages, resolving customer concerns through active listening, empathy and problem-solving.",
      "Generated leads for revenue campaigns by identifying, qualifying and converting potential clients.",
      "Managed customer chat interactions to ensure prompt and accurate query resolution.",
      "Analysed customer feedback and recurring issues, researched root causes and suggested improvements to customer service processes.",
    ],
  },
  {
    company: "Riyyog",
    period: "August 2022 – November 2023",
    role: "Social Media Marketing Intern",
    summary: "Supported client relationships and customised furniture solutions through B2B communication and audience-facing coordination.",
    highlights: [
      "Built and nurtured B2B relationships with architects, interior designers and clients.",
      "Understood client requirements and coordinated customised furniture solutions.",
      "Used product knowledge and client feedback to provide tailored recommendations and improve the sales experience.",
      "Maintained client records and strengthened long-term relationships through consistent service and follow-ups.",
    ],
  },
  {
    company: "Crafted Marbles",
    period: "November 2022 – April 2023",
    role: "Business Development Executive",
    summary: "Worked across client relationships, product consultation and business development in a customer-focused showroom environment.",
    highlights: [
      "Developed relationships with customers, architects and interior designers.",
      "Managed client conversations and supported showroom appeal and sales strategies.",
      "Understood customer feedback and translated requirements into customised furniture solutions.",
      "Used product knowledge to guide customers and colleagues, building confidence in product recommendations.",
      "Focused on customer experience, lasting client relationships and team contribution.",
    ],
  },
  {
    company: "Studio Pepperfry",
    period: "April 2023 – February 2024",
    role: "Home Consultant",
    summary: "Delivered consultative showroom experiences, helping customers make considered furniture and home-design decisions.",
    highlights: [
      "Guided customers through premium furniture selections and purchase decisions.",
      "Collaborated with interior designers and architects to understand requirements and recommend tailored solutions.",
      "Curated showroom displays and promotional experiences to improve customer engagement, footfall and sales.",
      "Used market insights and product expertise to support informed customer decisions.",
      "Coordinated with internal teams to create a seamless journey from consultation to delivery.",
    ],
  },
  {
    company: "Urban Ladder – Reliance Retail",
    period: "April 2024 – April 2025",
    role: "Senior Design Consultant",
    summary: "Supported premium residential and office customer journeys through consultative selling, design solutions and showroom operations.",
    highlights: [
      "Consulted residential and office customers, understood their requirements and recommended suitable design solutions.",
      "Collaborated with interior designers and architects to support sales and customer satisfaction.",
      "Managed showroom displays, promotions and product presentation to improve customer engagement.",
      "Coordinated with marketing and logistics teams for smooth operations and timely deliveries.",
      "Used product expertise to recommend suitable solutions and premium services that could drive additional sales.",
    ],
  },
  {
    company: "Palmonas",
    period: "May 2025 – August 2026",
    summary: "Promoted from Senior Sales Executive to Assistant Store Manager, moving from personalised jewellery consulting into store operations and team leadership.",
    roles: [
      {
        title: "Senior Sales Executive",
        period: "May 2025 – March 2026",
        responsibilities: [
          "Delivered personalised jewellery consultations based on customers' styles, needs and preferences.",
          "Built strong customer relationships through consultative selling, product expertise and tailored recommendations.",
          "Supported sales through upselling, cross-selling, visual merchandising and promotional activities.",
          "Contributed to daily store operations, inventory coordination and customer experience.",
        ],
      },
      {
        title: "Assistant Store Manager",
        period: "April 2026 – August 2026",
        promoted: true,
        responsibilities: [
          "Oversaw daily store operations and ensured smooth sales execution.",
          "Led, coached and supported the team in achieving sales targets.",
          "Monitored sales KPIs, conversion and revenue to identify growth opportunities.",
          "Maintained premium customer experience, visual merchandising, inventory coordination and operational accuracy.",
          "Resolved customer concerns and drove effective service recovery.",
          "Supported team productivity, operational excellence and adherence to company standards.",
        ],
      },
    ],
  },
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
  ["40L+", "Revenue generated from corporate orders"],
  ["25L+", "Monthly sales achieved at Pepperfry and Urban Ladder"],
  ["19L+", "Highest single sale at Palmonas"],
  ["30L+", "Gold sales generated in less than 12 months"],
  ["1CR+", "Demi-fine jewellery sales contribution"],
  ["7.9L", "Highest single bill at Urban Ladder"],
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
