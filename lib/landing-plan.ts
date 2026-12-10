import { contact } from "./site";
import type { IconName } from "./landing";

/*
 * Content for the sections added in the "Variation 2" recommendation: proof in the hero,
 * the free session, the intake plan, funding, the checklist, parents, career paths and
 * top universities.
 *
 * Anything that needs a real record or a business decision (such as how long the session
 * runs) is left empty here. Empty items are not shown on the live site; in development they
 * show as marked placeholders so the layout can be reviewed. Fill them in only from real, confirmed information.
 */

/**
 * A review shown on the hero photo, quoted word for word from a public source. `source` names
 * where it was published. It is a review of Eduvert, not a study-abroad result, so it says
 * nothing about a course, university or visa unless the reviewer did.
 */
export type LandingStory = {
  quote: string;
  name: string;
  source: string;
  /** Star rating the reviewer gave, out of 5. */
  rating?: number;
};

/**
 * From Eduvert's Google reviews (EduVert, Nerul), 5 stars, about ten months before December 2026.
 * None of the listing's 167 reviews is about study abroad yet, so this one speaks to the
 * team's mentoring, which is what the free session offers. Swap in a study-abroad review
 * once a student posts one.
 */
export const heroStory: LandingStory | null = {
  quote: "…the mentors possess excellent knowledge and real-world experience, which made the guidance truly valuable.",
  name: "Vishal Chatur",
  source: "Google review",
  rating: 5,
};

/**
 * Well-known universities in each country Eduvert counsels for, shown as examples of where
 * students can aim. Not a list of offers received; admission rests with each university.
 *
 * `logo` names a file in public/studyabroad/universities: each university's own logo as used
 * on its English Wikipedia page, trimmed and saved as WebP. `size` is that file's pixel size.
 */
export type TopUniversity = { name: string; country: string; logo: string; size: [number, number] };

export const topUniversities: TopUniversity[] = [
  { name: "University of Oxford", country: "UK", logo: "oxford", size: [412, 120] },
  { name: "Massachusetts Institute of Technology", country: "USA", logo: "mit", size: [227, 120] },
  { name: "University of Toronto", country: "Canada", logo: "toronto", size: [334, 120] },
  { name: "The University of Melbourne", country: "Australia", logo: "melbourne", size: [120, 120] },
  { name: "Trinity College Dublin", country: "Ireland", logo: "trinity", size: [454, 120] },
  { name: "Sorbonne University", country: "France", logo: "sorbonne", size: [298, 120] },
  { name: "The University of Auckland", country: "New Zealand", logo: "auckland", size: [305, 120] },
  { name: "University of Cambridge", country: "UK", logo: "cambridge", size: [520, 108] },
  { name: "Stanford University", country: "USA", logo: "stanford", size: [520, 109] },
  { name: "McGill University", country: "Canada", logo: "mcgill", size: [514, 120] },
  { name: "The University of Sydney", country: "Australia", logo: "sydney", size: [347, 120] },
  { name: "University College Dublin", country: "Ireland", logo: "ucd", size: [82, 120] },
  { name: "HEC Paris", country: "France", logo: "hec", size: [267, 120] },
  { name: "University of Otago", country: "New Zealand", logo: "otago", size: [364, 120] },
  { name: "Imperial College London", country: "UK", logo: "imperial", size: [520, 57] },
  { name: "Harvard University", country: "USA", logo: "harvard", size: [477, 120] },
  { name: "University of British Columbia", country: "Canada", logo: "ubc", size: [520, 109] },
  { name: "UNSW Sydney", country: "Australia", logo: "unsw", size: [287, 120] },
  { name: "Sciences Po", country: "France", logo: "sciencespo", size: [520, 82] },
  { name: "University College London", country: "UK", logo: "ucl", size: [428, 120] },
  { name: "Columbia University", country: "USA", logo: "columbia", size: [520, 77] },
  { name: "University of Waterloo", country: "Canada", logo: "waterloo", size: [501, 120] },
  { name: "Monash University", country: "Australia", logo: "monash", size: [409, 120] },
  { name: "The University of Edinburgh", country: "UK", logo: "edinburgh", size: [504, 120] },
  { name: "University of California, Berkeley", country: "USA", logo: "berkeley", size: [441, 120] },
  { name: "King's College London", country: "UK", logo: "kcl", size: [180, 120] },
  { name: "Carnegie Mellon University", country: "USA", logo: "cmu", size: [520, 47] },
  { name: "The University of Manchester", country: "UK", logo: "manchester", size: [284, 120] },
  { name: "New York University", country: "USA", logo: "nyu", size: [520, 89] },
  { name: "London School of Economics", country: "UK", logo: "lse", size: [351, 120] },
];

/**
 * What the free session involves. `pending` marks a detail that still needs the counselling
 * team to confirm it; such a line shows only as a placeholder in development.
 */
export type SessionPart = {
  icon: IconName;
  when: string;
  title: string;
  points: { text: string; pending?: boolean }[];
};

/** For example "About 45 min", shown beside "During". Set once the counselling team confirms it. */
export const sessionLength: string | null = null;

export const sessionParts: SessionPart[] = [
  {
    icon: "send",
    when: "Before",
    title: "We fix a time",
    points: [
      { text: "Share your name and WhatsApp number" },
      { text: "A counsellor messages you to set a time" },
      { text: "Meet at Seawoods, or talk by phone or WhatsApp" },
    ],
  },
  {
    icon: "users",
    when: "During",
    title: "We talk it through",
    points: [
      { text: "Your course, marks, budget and intake" },
      { text: "Countries that fit, compared side by side" },
      { text: "Ambitious, likely and safe universities" },
      { text: "Which English test, and when" },
    ],
  },
  {
    icon: "file",
    when: "After",
    title: "You get a plan",
    points: [
      { text: "A balanced shortlist of universities for your profile" },
      { text: "Next steps for your intake" },
      { text: "No obligation to continue" },
    ],
  },
];

/** A typical plan for the September intake, working back from it. Months are a guide only. */
export type IntakeStage = {
  icon: IconName;
  /** First and last month of the stage, 0 = January, relative to the intake year (negative = the year before). */
  from: [year: -1 | 0, month: number];
  to: [year: -1 | 0, month: number];
  title: string;
  text: string;
};

export const intakeStages: IntakeStage[] = [
  {
    icon: "search",
    from: [-1, 8],
    to: [0, 0],
    title: "Shortlist & English test",
    text: "Pick countries and courses. Book IELTS, TOEFL or PTE.",
  },
  {
    icon: "file",
    from: [0, 0],
    to: [0, 2],
    title: "Applications",
    text: "Statement of purpose, references and documents.",
  },
  {
    icon: "coins",
    from: [0, 2],
    to: [0, 4],
    title: "Offers & funding",
    text: "Compare offers, plan funds and any education loan.",
  },
  {
    icon: "passport",
    from: [0, 5],
    to: [0, 7],
    title: "Student visa",
    text: "Documents, proof of funds and interview prep.",
  },
  {
    icon: "plane",
    from: [0, 7],
    to: [0, 8],
    title: "Pre-departure",
    text: "Housing, travel and practical checks.",
  },
];

export const fundingRoutes: { icon: IconName; title: string; points: string[] }[] = [
  {
    icon: "award",
    title: "Scholarships",
    points: [
      "Merit scholarships and fee waivers from universities",
      "Government scholarships, such as Chevening for the UK",
      "Help with the essays and documents they ask for",
    ],
  },
  {
    icon: "bank",
    title: "Education loans",
    points: [
      "Secured and unsecured loans from banks and NBFCs",
      "What lenders ask for, and how long approval takes",
      "Using a loan sanction letter as proof of funds for a visa",
    ],
  },
];

/** The checklist preview. Items marked `faded` sit under the fold of the preview card. */
export const checklistItems: { text: string; faded?: boolean }[] = [
  { text: "Passport (valid for the whole course)" },
  { text: "Mark sheets and degree certificates" },
  { text: "English test score (IELTS, TOEFL or PTE)" },
  { text: "Statement of purpose and CV" },
  { text: "Letters of recommendation" },
  { text: "Proof of funds and loan letter", faded: true },
  { text: "…and country-specific visa forms", faded: true },
];

export const parentPoints: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "coins",
    title: "The full cost, before you apply",
    text: "Tuition, living costs and the funds a visa asks you to show, in rupees.",
  },
  {
    icon: "shield",
    title: "Honest about outcomes",
    text: "Universities decide admissions and scholarships; immigration authorities decide visas. We never promise either.",
  },
  {
    icon: "phone",
    title: "One counsellor to call",
    text: "You always know who to call, from the shortlist to the visa.",
  },
  {
    icon: "pin",
    title: "An office you can visit",
    text: contact.address.replace(" - ", " "),
  },
];

/**
 * Popular paths for Indian students. A counsellor should confirm the course and country pairs.
 * `course` is the closest option in the enquiry form's Course field (courseOptions in lib/site.ts).
 */
export const careerPaths: { icon: IconName; title: string; courses: string; countries: string[]; course: string }[] = [
  {
    icon: "briefcase",
    title: "Business & management",
    course: "Business and management",
    courses: "MBA, MiM, International Business, Marketing.",
    countries: ["UK", "USA", "Canada", "France"],
  },
  {
    icon: "cpu",
    title: "Computer science & AI",
    course: "Computer science and IT",
    courses: "MS Computer Science, AI, Cyber Security, Software Engineering.",
    countries: ["USA", "Canada", "Ireland", "Australia"],
  },
  {
    icon: "chart",
    title: "Data & analytics",
    course: "Data science",
    courses: "Data Science, Business Analytics, FinTech.",
    countries: ["UK", "USA", "Ireland", "Canada"],
  },
  {
    icon: "gear",
    title: "Engineering",
    course: "Engineering",
    courses: "Mechanical, Civil, Electrical, Engineering Management.",
    countries: ["USA", "Canada", "Australia"],
  },
  {
    icon: "heart",
    title: "Health & life sciences",
    course: "Health and nursing",
    courses: "Public Health, Biotechnology, Healthcare Management.",
    countries: ["UK", "Australia", "New Zealand"],
  },
  {
    icon: "pen",
    title: "Design, media & hospitality",
    course: "Art and design",
    courses: "Design, Media, Hospitality and Tourism Management.",
    countries: ["UK", "France", "Australia"],
  },
];
