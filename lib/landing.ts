import { countries } from "./countries";
import { contact } from "./site";

/**
 * Copy for the /studyabroad advertising landing page.
 *
 * Every claim here is drawn from what Eduvert already publishes on this site.
 * No student numbers, years in business, partner universities, visa approval
 * rates, or guaranteed outcomes are stated.
 */

export const approach = [
  {
    title: "Your goals, first",
    short: "Subject, career, budget and intake.",
    text: "Counselling starts with what you want the degree to do for you: the subject, the career direction, the budget, and the intake you can realistically make.",
  },
  {
    title: "University and programme selection",
    short: "A balanced list: ambitious, likely and safe.",
    text: "A realistic list of ambitious, likely, and safer choices, chosen around your academic profile. Not a catalogue of every campus that will take an application.",
  },
  {
    title: "Application planning",
    short: "Deadlines, documents, the right order.",
    text: "Deadlines, documents, and the order in which applications should go out, mapped to the intake you are aiming for.",
  },
  {
    title: "Education financing guidance",
    short: "Costs, funding and scholarship questions.",
    text: "Tuition, living costs, and the funding questions worth asking. Where scholarships exist, they are looked at for your profile. Amounts are confirmed case by case.",
  },
  {
    title: "Visa preparation support",
    short: "Documents, funds and interview prep.",
    text: "Once an offer is in hand, preparation for that country’s student visa: the documents, the funds, and the interview where the process includes one.",
  },
];

export type LandingPhoto = {
  /** 800px and 1600px WebP, with JPEG fallbacks at the same sizes. */
  webp: [string, string];
  jpg: [string, string];
  /** Pixel widths of the small and large files. Defaults to 800 and 1600. */
  widths?: [number, number];
  width: number;
  height: number;
  alt: string;
};

function photo(name: string, jpgDir: string, width: number, height: number, alt: string): LandingPhoto {
  return {
    webp: [`/studyabroad/${name}-sm.webp`, `/studyabroad/${name}.webp`],
    jpg: [`${jpgDir}/${name}-sm.jpg`, `${jpgDir}/${name}.jpg`],
    width,
    height,
    alt,
  };
}

/*
 * UK, Canada, Australia, Ireland, France, and the campus photo are the site's existing
 * study-abroad photographs. The United States (Golden Gate Bridge, Tae Fuller) and
 * New Zealand (Milford Sound, Julius Silver) photographs are from Pexels, under the
 * Pexels License, and replace images that did not show their country.
 */
const countryPhotos: Record<string, LandingPhoto> = {
  uk: photo("uk", "/study-abroad", 1600, 1048, "A red-brick university building behind a wide green lawn in the United Kingdom."),
  usa: photo("usa", "/studyabroad", 1600, 1000, "The Golden Gate Bridge in San Francisco, with fog rolling in over the hills at sunset."),
  canada: photo("canada", "/study-abroad", 1600, 1067, "The Toronto skyline and the CN Tower at dusk."),
  australia: photo("australia", "/study-abroad", 1600, 755, "The Sydney Opera House lit up across the harbour at blue hour."),
  ireland: photo("ireland", "/study-abroad", 1600, 1067, "A busy pedestrian street of shopfronts and a church spire in an Irish city."),
  france: photo("france", "/study-abroad", 1600, 1064, "The Eiffel Tower above the Seine in the evening light."),
  nz: photo("nz", "/studyabroad", 1600, 1019, "Mitre Peak rising above the still water of Milford Sound in Fiordland, New Zealand."),
};

const shortNames: Record<string, string> = {
  uk: "UK",
  usa: "USA",
  nz: "New Zealand",
};

export const campusPhoto = photo(
  "campus",
  "/study-abroad",
  1600,
  1067,
  "Students with backpacks walking together across a university campus.",
);

/*
 * People photographs, from Pexels under the Pexels License (photo IDs 13771314, 7616706,
 * 10028387). They illustrate the page only: none is shown or captioned as an
 * Eduvert student, counsellor, or review. Cropped and re-encoded for this page.
 */
function people(name: string, width: number, height: number, widths: [number, number], alt: string): LandingPhoto {
  return {
    webp: [`/studyabroad/${name}-sm.webp`, `/studyabroad/${name}.webp`],
    jpg: [`/studyabroad/${name}-sm.jpg`, `/studyabroad/${name}.jpg`],
    widths,
    width,
    height,
    alt,
  };
}

export const peoplePhotos = {
  /** Supplied by Eduvert for the hero. */
  graduate: people("graduate", 1188, 860, [640, 1188], "A smiling graduate in a cap and gown holding a degree folder outside a university building."),
  student: people("student", 1200, 1500, [640, 1200], "A smiling graduate in a cap and gown holding up her degree certificate."),
  campusWalk: people("campus-walk", 1600, 1067, [800, 1600], "A smiling student with a backpack and notebooks on a leafy campus."),
  departure: people("departure", 1200, 1500, [640, 1200], "A student wheeling a pink suitcase into an international airport terminal."),
};

/**
 * Rupees per unit of each currency the cost ranges are written in. Reference rates of
 * 2 December 2026 (European Central Bank, via frankfurter.app). Refresh them when the
 * country cost ranges are updated.
 */
export const inrRates = { "£": 121.06, $: 92.99, "€": 100.95, CAD: 65.23, AUD: 61.61, NZD: 50.42 } as const;
export const inrRatesDate = "2 December 2026";

/** WhatsApp with a first line already written, so the chat opens ready to send and is traceable to this page. */
export const landingWhatsappHref = `${contact.whatsappHref}?text=${encodeURIComponent(
  "Hi Eduvert, I'd like free study abroad counselling. (Sent from the study abroad page)",
)}`;

/** Directions to the Seawoods office, for anyone who would rather talk in person. */
export const officeDirectionsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `Eduvert, ${contact.address}`,
)}`;

type Lakhs = [number, number];

/**
 * Turns a published range such as "£11–38k", "CAD 16–50k", "NZD 20k" or "€800–1,200/mo"
 * into a yearly amount in rupees (unrounded lakhs), so the landing page works from the
 * same figures the country pages show.
 */
function rangeInLakhs(range: string): Lakhs | null {
  const match = range.match(/^(£|\$|€|CAD |AUD |NZD )([\d,.]+)(?:–([\d,.]+))?(k)?(\/mo)?$/);
  if (!match) return null;
  const rate = inrRates[match[1].trim() as keyof typeof inrRates];
  const unit = (match[4] ? 1000 : 1) * (match[5] ? 12 : 1);
  const toLakhs = (value: string) => (Number(value.replace(/,/g, "")) * unit * rate) / 100000;
  return [toLakhs(match[2]), toLakhs(match[3] ?? match[2])];
}

/** Rounds a range outwards to whole lakhs, so a converted range never looks cheaper than its source. */
const outward = (range: Lakhs | null): Lakhs | null => (range ? [Math.floor(range[0]), Math.ceil(range[1])] : null);

function totalLakhs(tuition: Lakhs | null, living: Lakhs | null): Lakhs | null {
  return tuition && living ? outward([tuition[0] + living[0], tuition[1] + living[1]]) : null;
}

/**
 * Plain words for the work rights each country's planning figures name, drawn from what
 * the country pages already say. France's figure is a limit on work during study.
 */
const workNotes: Record<string, { label: string; text: string }> = {
  uk: { label: "After study", text: "Graduate route: stay and work after your degree" },
  usa: { label: "After study", text: "OPT: up to 12 months, more for eligible STEM" },
  canada: { label: "After study", text: "PGWP: a work permit, up to 3 years by programme" },
  australia: { label: "After study", text: "A post-study work visa for eligible graduates" },
  ireland: { label: "After study", text: "Stay-back: 1 to 2 years, by award" },
  france: { label: "Work", text: "Up to 964 hours a year while you study" },
  nz: { label: "After study", text: "A post-study work visa, by qualification" },
};

/** The seven destinations, in the order the site already uses. `name` matches the form's option values. */
export const landingCountries = countries.map((country) => ({
  slug: country.slug,
  name: country.name,
  /** Short label for tabs and chips. */
  short: shortNames[country.slug] ?? country.name,
  intake: country.intakes[0]?.title ?? "",
  intakes: country.intakes.map((intake) => intake.title),
  tuition: country.planning.tuitionShort,
  /** The tuition range in lakhs of rupees a year, at `inrRates`. */
  tuitionLakhs: outward(rangeInLakhs(country.planning.tuitionShort)),
  living: country.planning.livingShort,
  livingLakhs: outward(rangeInLakhs(country.planning.livingShort)),
  /** Tuition plus living, a year, in lakhs. */
  totalLakhs: totalLakhs(rangeInLakhs(country.planning.tuitionShort), rangeInLakhs(country.planning.livingShort)),
  afterStudy: country.planning.afterStudy,
  work: workNotes[country.slug] ?? { label: "After study", text: country.planning.afterStudy },
  highlights: country.reasons.map((reason) => reason.title),
  photo: countryPhotos[country.slug],
}));

export type LandingCountry = (typeof landingCountries)[number];

/** Shown beside every cost figure. The same caveat the country pages carry. */
export const landingCostNote =
  "Broad public ranges a year, for planning only. Not an Eduvert fee or a university offer. Confirm on your offer letter and the visa guidance in force when you apply.";

export type LandingTestimonial = {
  id: string;
  quote: string;
  /** Only as published by the student. Leave out anything that is not on the original review. */
  name?: string;
  detail?: string;
};

/**
 * Verified study-abroad testimonials only.
 *
 * Eduvert's published reviews (eduvert.co/testimonials, Google via Trustindex)
 * are about the digital marketing course, not study-abroad counselling, and the
 * lines in lib/voices.ts are drafted copy rather than students' own words.
 * Neither can be shown here as study-abroad proof. The spotlight section stays
 * hidden until genuine reviews are added to this list.
 */
export const landingTestimonials: LandingTestimonial[] = [];

export type LandingVideo = {
  /** The YouTube video id. */
  id: string;
  /** As the video itself names the student; left out where it does not. */
  name?: string;
  duration: string;
  /** Portrait poster cut from the video's own thumbnail, in public/studyabroad/voices. */
  poster: string;
  /** A line the student says in the video, word for word; only fillers ("uh") are dropped. */
  quote: string;
  /** Shot upright on a phone (a YouTube Short), so it can fill the portrait card. */
  tall?: boolean;
};

/**
 * Student videos from eduvert.co/testimonials (Eduvert's YouTube channel). They are
 * about Eduvert's digital marketing course; the section presents them as Eduvert students
 * on how the team teaches and supports them, not as study abroad results. Quotes were
 * taken from YouTube's captions; check each against its video before changing it.
 * Add study abroad testimonial videos here as students record them.
 */
export const landingVideos: LandingVideo[] = [
  {
    id: "EQOAhg6z_UA",
    name: "Asma Dawnak",
    duration: "0:32",
    poster: "asma",
    tall: true,
    quote: "I have started with freelancing activities after learning the course from here.",
  },
  {
    id: "VA7mJQN5IKo",
    name: "Mathew Thomas",
    duration: "2:33",
    poster: "mathew",
    quote: "This course has given me a boost in my career.",
  },
  {
    id: "hAZUtsUIu18",
    name: "Rohan Gantani",
    duration: "0:23",
    poster: "rohan",
    tall: true,
    quote: "I'm equipped with skills and knowledge to run effective digital campaigns.",
  },
  {
    id: "28qywg6u-W8",
    name: "Sapna Surana",
    duration: "1:09",
    poster: "sapna",
    quote: "The overall experience with everyone was amazing.",
  },
  {
    id: "_K4dRHGwIaI",
    duration: "0:31",
    poster: "student",
    tall: true,
    quote: "My confidence level has boosted up.",
  },
];

export const landingFaqs = [
  {
    question: "Is the counselling really free?",
    answer:
      "Yes. The first counselling conversation is free and comes with no obligation. If you then choose Eduvert’s paid support, any fee is agreed with you in writing, and Eduvert’s cancellation and refund policies apply to it.",
  },
  {
    question: "I’m a parent. Can I enquire for my son or daughter?",
    answer:
      "Yes. Put your own name and number in the form, and add your child’s course, marks and intake in the message. The counsellor will talk it through with you, and with your child too if you like.",
  },
  {
    question: "Can I study abroad with low marks, a gap year or backlogs?",
    answer:
      "Often, yes. Entry requirements differ by country, university, and course, and many universities look at your whole profile rather than one mark. A counsellor checks where you can realistically apply, and how to explain a study gap in your statement of purpose. No admission can be promised.",
  },
  {
    question: "Can Eduvert guide me through education financing?",
    answer:
      "Counselling covers the costs to plan for, including tuition, living costs, and the funds a student visa asks you to show, along with scholarships or other funding that may suit your profile. Awards are decided by universities and other bodies, so no scholarship or amount is promised.",
  },
  {
    question: "When will I hear back after I enquire?",
    answer: `Your details go straight to Eduvert’s counselling team, and a counsellor contacts you by phone or WhatsApp on the number you gave. If you would rather not wait, call or WhatsApp ${contact.phoneDisplay} and start the conversation yourself.`,
  },
  {
    question: "How can Eduvert help me study abroad?",
    answer:
      "Eduvert’s counsellors work through the decisions in order: your profile and goals, the country and university shortlist, applications and documents, the costs and funding questions, and preparation for the student visa once you hold an offer.",
  },
  {
    question: "How do I choose the right country and university?",
    answer:
      "Start with the course, your academic record, your budget, and what you want after graduation. Countries differ in tuition, living costs, intakes, and post-study work rules. A counsellor helps you weigh those against your profile and build a shortlist of reach, match, and safer options.",
  },
  {
    question: "Can Eduvert help me understand admission requirements?",
    answer:
      "Yes. Requirements are set by each university and programme, and can include academic scores, English test results, a statement of purpose, references, and sometimes a portfolio or entrance test. Counselling checks your profile against what each shortlisted course asks for.",
  },
  {
    question: "Do I need IELTS, TOEFL or PTE to study abroad?",
    answer:
      "Most universities in English-speaking countries ask for proof of English, and IELTS, TOEFL, and PTE Academic are among the tests they commonly accept. Which test, and what score, depends on the university and the course, so check the requirement for each programme before you book.",
  },
  {
    question: "What support is available for visa preparation?",
    answer:
      "After you receive an offer, Eduvert helps you prepare for that country’s student visa: the document checklist, proof of funds, and interview preparation where the process includes one. The decision rests with the immigration authorities, so no outcome can be guaranteed.",
  },
  {
    question: "When should I begin planning my application?",
    answer:
      "Earlier is easier. English tests, shortlisting, applications, and visas each take time, and popular courses fill early. If your intake is close, a counsellor can tell you what is still realistic and what is worth aiming for in the next one.",
  },
];

/**
 * The same questions in the order the page used before the v2 changes, for the /studyabroad/b
 * test page. Built from landingFaqs, so the wording stays the same on both pages.
 */
const classicFaqOrder = [
  "Is the counselling really free?",
  "How can Eduvert help me study abroad?",
  "How do I choose the right country and university?",
  "Can I study abroad with low marks, a gap year or backlogs?",
  "Can Eduvert help me understand admission requirements?",
  "Do I need IELTS, TOEFL or PTE to study abroad?",
  "Can Eduvert guide me through education financing?",
  "What support is available for visa preparation?",
  "When should I begin planning my application?",
  "When will I hear back after I enquire?",
  "I’m a parent. Can I enquire for my son or daughter?",
];

export const landingFaqsClassic = [
  ...classicFaqOrder.flatMap((question) => landingFaqs.filter((faq) => faq.question === question)),
  ...landingFaqs.filter((faq) => !classicFaqOrder.includes(faq.question)),
];

/** Proof points for the strip under the hero. Each is something Eduvert already states on this site. */
export const trustPoints = [
  { icon: "chat", title: "Free counselling", text: "A one-to-one conversation about your plans" },
  { icon: "list", title: "A balanced shortlist", text: "Ambitious, likely and safe universities for your profile" },
  { icon: "passport", title: "Applications to visa", text: "Funding and visa, planned in the right order" },
  { icon: "pin", title: "Seawoods, Navi Mumbai", text: "Meet in person, or talk by phone or WhatsApp" },
] as const;

export type IconName =
  | "chat"
  | "globe"
  | "list"
  | "pin"
  | "compass"
  | "file"
  | "coins"
  | "passport"
  | "plane"
  | "check"
  | "plus"
  | "phone"
  | "spark"
  | "clock"
  | "book"
  | "user"
  | "mail"
  | "arrow"
  | "send"
  | "users"
  | "search"
  | "award"
  | "bank"
  | "shield"
  | "briefcase"
  | "cpu"
  | "chart"
  | "gear"
  | "heart"
  | "pen"
  | "download";

/**
 * Common worries, answered plainly. "Ask about this" drops the topic into the enquiry.
 * Nothing here promises an admission, a scholarship, or a visa.
 */
export const concerns: { icon: IconName; question: string; answer: string; topic: string }[] = [
  {
    icon: "globe",
    question: "Not sure which country suits you?",
    answer: "Costs, intakes, and post-study rules differ a lot. A counsellor compares them against your course and budget.",
    topic: "Choosing a country",
  },
  {
    icon: "coins",
    question: "Worried about the total cost?",
    answer: "See tuition, living costs, and the funds a visa asks you to show before you apply, not after.",
    topic: "Costs and funding",
  },
  {
    icon: "book",
    question: "Low marks, a gap year or backlogs?",
    answer: "Entry rules vary by university and course. Find out where your profile can still fit, and how to explain a gap.",
    topic: "Low marks, a gap year or backlogs",
  },
  {
    icon: "passport",
    question: "Nervous about the student visa?",
    answer: "Prepare the documents, the proof of funds, and the interview with someone who has seen the checklist before.",
    topic: "Student visa preparation",
  },
  {
    icon: "spark",
    question: "Need an IELTS, TOEFL or PTE score?",
    answer: "Know which test, and which score, each programme on your shortlist actually asks for before you book.",
    topic: "English test requirements",
  },
  {
    icon: "clock",
    question: "Is your intake getting close?",
    answer: "Find out what is still realistic for the coming intake, and what is worth aiming for in the next one.",
    topic: "Timing for my intake",
  },
];
