import Link from "next/link";
import { PublicPage, PublicSection } from "@/components/PublicPage";

export const metadata = { title: "Terms and Conditions | Becomes" };

export default function TermsPage() {
  return (
    <PublicPage title="Terms and Conditions" intro="These terms describe how you may use Becomes, its previews, and exported projects." legal>
      <PublicSection title="Using Becomes">Becomes lets you create, edit, and export model-assisted website prototypes. Use the service lawfully and only submit material you have permission to use. Respect other people’s rights and the rights attached to any images, code, or content you provide.</PublicSection>
      <PublicSection title="Acceptable use">Do not use Becomes to deceive, harass, or harm others, distribute malicious material, infringe intellectual property, or interfere with the service or its usage limits.</PublicSection>
      <PublicSection title="Review before publishing">Model output can contain mistakes, fictional sample data, or incomplete integrations. Check the accuracy, accessibility, licensing, and security of an export before publishing it. Connect your own services if you need real form submissions, payments, or other live data.</PublicSection>
      <PublicSection title="Availability">Generation relies on third-party providers and their availability. Becomes may change or become unavailable. Export work you need to keep. Nothing in these terms limits rights you have under applicable law.</PublicSection>
      <PublicSection title="Questions"><p>See the <Link href="/privacy" className="underline underline-offset-4">Privacy Policy</Link> for data handling. You can contact the maintainers through the <a href="https://github.com/Aditya-Karmalkar/Becomes" className="underline underline-offset-4">Becomes project</a>.</p></PublicSection>
    </PublicPage>
  );
}
