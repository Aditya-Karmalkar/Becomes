import { PublicPage, PublicSection } from "@/components/PublicPage";

export const metadata = { title: "Privacy Policy | Becomes" };

export default function PrivacyPage() {
  return (
    <PublicPage title="Privacy Policy" intro="How Becomes handles information when you visit the site or generate and edit a website." legal>
      <PublicSection title="Prompts and generated content">When you generate or edit a site, Becomes sends your brief, edit instructions, and relevant canvas context to its server. Depending on the deployment configuration, inference requests may be sent to Cloudflare Workers AI, Groq, or OpenRouter. Avoid entering passwords, private records, and other sensitive information in the canvas.</PublicSection>
      <PublicSection title="Browser storage and exports">The canvas stores the current site and its edit history in browser session storage. Closing the tab or resetting the canvas clears that session in normal use. Exporting creates a ZIP you can save and manage yourself.</PublicSection>
      <PublicSection title="Hosting and operational data">Vercel hosts Becomes. The service and its hosting provider may process technical data, such as IP addresses, request identifiers, and errors, to serve requests, enforce limits, and troubleshoot failures.</PublicSection>
      <PublicSection title="Analytics">
        <p>Becomes uses Microsoft Clarity to understand how people interact with the site. Clarity can collect interaction events, create heatmaps and session recordings, and use cookies or similar technologies. See the <a href="https://privacy.microsoft.com/en-us/privacystatement" className="underline underline-offset-4">Microsoft Privacy Statement</a> for Microsoft’s data practices.</p>
      </PublicSection>
      <PublicSection title="Questions and privacy requests">
        <p>Contact the maintainers through the <a href="https://github.com/Aditya-Karmalkar/Becomes" className="underline underline-offset-4">Becomes project</a> to ask about this policy or about privacy rights available where you live. Keep personal and sensitive information out of public issues.</p>
      </PublicSection>
    </PublicPage>
  );
}
