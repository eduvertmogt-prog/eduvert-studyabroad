import { LeadFormInline } from "./lead-form/site-lead-form";

/** The Contact page form: the two-step lead form (components/lead-form) inside the site's form card. */
export function EnquiryForm() {
  return (
    <div className="form-card">
      <LeadFormInline />
    </div>
  );
}
