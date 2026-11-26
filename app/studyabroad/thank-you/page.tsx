import type { Metadata } from "next";
import { LandingFooter } from "../../../components/landing/footer";
import { LandingHeader } from "../../../components/landing/header";
import { ThankYouView } from "../../../components/landing/thank-you";
import "../../studyabroad.css";

export const metadata: Metadata = {
  title: "Enquiry Received | Eduvert",
  description: "Thank you for contacting Eduvert about studying abroad. Our counselling team will be in touch.",
};

export default function StudyAbroadThankYouPage() {
  return (
    <div className="lp lp-ty-page">
      <LandingHeader variant="thanks" />
      <main id="content">
        <ThankYouView />
      </main>
      <LandingFooter />
    </div>
  );
}
