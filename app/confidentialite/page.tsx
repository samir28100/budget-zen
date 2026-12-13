import { LegalPage, readLegalPage } from "@/components/content/legal-page";
import { pageMetadata } from "@/lib/seo";

const page = readLegalPage("confidentialite");

export const metadata = pageMetadata({
  title: page.title,
  description: page.description,
  path: "/confidentialite",
});

export default function Page() {
  return <LegalPage name="confidentialite" />;
}
