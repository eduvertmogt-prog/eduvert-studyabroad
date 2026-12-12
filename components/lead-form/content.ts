import type { LeadFormContent } from "./lead-form"

/** What the lead form says and asks on the Study Abroad site (www.eduvertoverseas.com). */
export const ctaLabel = "Book a Free Consultation"

export const leadFormContent: LeadFormContent = {
  title: "Book a Free Counselling Session",
  lede: "Tell us where you'd like to study. A counsellor will reach out on WhatsApp.",
  consent: "We'll use your details to contact you about your free consultation, even if you don't finish the next step.",
  stepTwoTitle: "Almost done.",
  stepTwoLede: "A few details so your counsellor can prepare.",
  questions: [
    {
      key: "filledBy",
      label: "Who's filling this in?",
      columns: 2,
      options: [
        { value: "student", label: "I'm the student" },
        { value: "parent", label: "I'm a parent" },
      ],
      missing: "Tell us who's filling this in.",
    },
    {
      /** Answer values are the country slugs (lib/countries.ts), so a country page or pick can pre-tick it. */
      key: "destinations",
      label: "Where would you like to study?",
      hint: "Select all that apply",
      multiple: true,
      alone: "not-sure",
      columns: 2,
      options: [
        { value: "uk", label: "UK" },
        { value: "usa", label: "USA" },
        { value: "canada", label: "Canada" },
        { value: "australia", label: "Australia" },
        { value: "ireland", label: "Ireland" },
        { value: "france", label: "France" },
        { value: "nz", label: "New Zealand" },
        { value: "not-sure", label: "Not sure yet" },
      ],
      missing: "Select a country, or “Not sure yet”.",
      inMessage: "Destination",
    },
    {
      key: "level",
      label: "What would you like to study?",
      columns: 2,
      options: [
        { value: "bachelors", label: "Bachelor's" },
        { value: "masters", label: "Master's" },
        { value: "mba", label: "MBA" },
        { value: "phd", label: "PhD" },
        { value: "diploma-foundation", label: "Diploma / Foundation" },
        { value: "not-sure", label: "Not sure yet" },
      ],
      missing: "Choose a study level.",
      inMessage: "Level",
    },
    {
      key: "intake",
      label: "When do you want to start?",
      columns: 2,
      options: [
        { value: "2027-01", label: "January 2027" },
        { value: "2027-05", label: "May 2027" },
        { value: "2027-09", label: "September 2027" },
        { value: "2028-later", label: "2028 or later" },
        { value: "not-sure", label: "Not sure yet" },
      ],
      missing: "Tell us when you'd like to start.",
      inMessage: "Intake",
    },
  ],
  submitLabel: "Submit & Open WhatsApp →",
  doneText: "Your details were saved. Continue on WhatsApp whenever you're ready.",
  doneLabel: "Continue on WhatsApp →",
  whatsappNumber: "919619678085",
  whatsappIntro: "Hi EduVert! I've just booked a free counselling session.",
}
