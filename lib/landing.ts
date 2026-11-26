import { countries } from "./countries";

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
    text: "Counselling starts with what you want the degree to do for you: the subject, the career direction, the budget, and the intake you can realistically make.",
  },
  {
    title: "University and programme selection",
    text: "A realistic list of reach, match, and safer options, chosen around your academic profile. Not a catalogue of every campus that will take an application.",
  },
  {
    title: "Application planning",
    text: "Deadlines, documents, and the order in which applications should go out, mapped to the intake you are aiming for.",
  },
  {
    title: "Education financing guidance",
    text: "Tuition, living costs, and the funding questions worth asking. Where scholarships exist, they are looked at for your profile. Amounts are confirmed case by case.",
  },
  {
    title: "Visa preparation support",
    text: "Once an offer is in hand, preparation for that country’s student visa: the documents, the funds, and the interview where the process includes one.",
  },
];

export const landingServices = [
  {
    title: "University Shortlisting",
    lede: "Universities and programmes weighed against your goals and academic profile.",
    text: "Grades, test scores, work experience, and budget are set against what each programme asks for. The result is a shortlist you can defend, with reach, match, and safer options, rather than a long list of names.",
    points: ["Course and country fit", "Eligibility against entry requirements", "Reach, match, and safer options"],
  },
  {
    title: "Education Financing",
    lede: "A clear view of what studying abroad will cost, and how it might be funded.",
    text: "Tuition is only part of the picture. Living costs, country-specific expenses, visa funds, and available funding all shape what makes sense. Where a scholarship or other funding exists, counselling looks at whether it fits your profile.",
    points: ["Tuition and living-cost planning", "Scholarships where they exist", "Funds the visa will ask to see"],
  },
  {
    title: "Application Guidance",
    lede: "Documents, requirements, and deadlines, prepared in the right order.",
    text: "Each university sets its own requirements. Counselling maps what every shortlisted application needs, from transcripts and English scores to a statement of purpose and references, and plans when each one should go out.",
    points: ["Requirement checks per programme", "Statement of purpose and documents", "Intake and deadline planning"],
  },
  {
    title: "Visa Preparation",
    lede: "Preparation for the student visa once an offer is in hand.",
    text: "Each country runs its own student visa process. Eduvert helps you prepare the document file, understand the funds you need to show, and get ready for an interview where the process includes one. The decision rests with the immigration authorities.",
    points: ["Document checklist", "Proof of funds", "Interview preparation where required"],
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

export const campusPhoto = photo(
  "campus",
  "/study-abroad",
  1600,
  1067,
  "Students with backpacks walking together across a university campus.",
);

export const deskPhoto: LandingPhoto = {
  webp: ["/studyabroad/desk-sm.webp", "/studyabroad/desk.webp"],
  jpg: ["/studyabroad/desk-sm.jpg", "/studyabroad/desk.jpg"],
  widths: [640, 1024],
  width: 1024,
  height: 558,
  alt: "An open notebook, highlighted course notes, and a laptop on a study desk.",
};

/** The seven destinations, in the order the site already uses. `name` matches the form's option values. */
export const landingCountries = countries.map((country) => {
  const firstIntake = country.intakes[0]?.title ?? "";
  return {
    slug: country.slug,
    name: country.name,
    intake: firstIntake,
    afterStudy: country.planning.afterStudy,
    photo: countryPhotos[country.slug],
  };
});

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

export const landingFaqs = [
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
    question: "Can Eduvert guide me through education financing?",
    answer:
      "Counselling covers the costs to plan for, including tuition, living costs, and the funds a student visa asks you to show, along with scholarships or other funding that may suit your profile. Awards are decided by universities and other bodies, so no scholarship or amount is promised.",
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
  {
    question: "What happens after I submit an enquiry?",
    answer:
      "Your details are saved for Eduvert’s counselling team, who will get in touch using the contact details you provided to talk through your plans. You can also call or message on WhatsApp if you would rather start the conversation yourself.",
  },
];
