import { LegalPage, readLegalPage } from "@/components/content/legal-page";
import { pageMetadata } from "@/lib/seo";

const page = readLegalPage("mentions-legales");

export const metadata = pageMetadata({
  title: page.title,
  description: page.description,
  path: "/mentions-legales",
});

export default function Page() {
  return <LegalPage name="mentions-legales" />;
}
