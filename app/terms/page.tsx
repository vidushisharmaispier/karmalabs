import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/legal-page";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  robots: { index: false },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="Draft: not yet in effect"
      sections={[
        { heading: "Services", body: "Placeholder: describe the services and products covered by these terms." },
        { heading: "Payments and refunds", body: "Placeholder: describe pricing, payment methods, renewals and refunds." },
        { heading: "Acceptable use", body: "Placeholder: describe how the services and products may and may not be used." },
        { heading: "Liability", body: "Placeholder: describe limitations of liability." },
        { heading: "Contact", body: "Placeholder: explain how to reach Karma Labs about these terms." },
      ]}
    />
  );
}
