import { leadFormContent } from "../components/lead-form/content";
import { countries } from "./countries";
import { firstChoice, type LeadSite } from "./lead-intake";

/**
 * The Study Abroad site's side of the lead form (lib/lead-intake.ts): enquiries arrive in the CRM as counselling
 * requests, filed under the first country ticked (the CRM knows destinations by their page, e.g. study-in-canada),
 * with the start the visitor chose as the intake text. Every country ticked is listed in the answers.
 */
export const leadSite: LeadSite = {
  site: "sa",
  intent: "counselling",
  content: leadFormContent,
  program: (answers) => {
    const choice = firstChoice(leadFormContent, answers, "destinations");
    const country = countries.find((item) => item.slug === choice?.value);
    return country ? { kind: "destination", slug: country.path, label: country.name } : null;
  },
  intake: (answers) => firstChoice(leadFormContent, answers, "intake")?.label ?? null,
};
