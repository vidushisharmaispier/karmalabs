import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  robots: { index: false },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="Draft: not yet in effect"
      sections={[
        { heading: "Information we collect", body: "Placeholder: describe the data collected through the website, the contact form and the products." },
        { heading: "How we use it", body: "Placeholder: describe why the data is used and on what basis." },
        { heading: "Sharing and processors", body: "Placeholder: list the services that process data on Karma Labs' behalf." },
        { heading: "Retention", body: "Placeholder: describe how long data is kept." },
        { heading: "Your rights", body: "Placeholder: describe how to access, correct or delete your data." },
      ]}
    />
  );
}
