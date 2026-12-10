import { PublicPage, PublicSection } from "@/components/PublicPage";

export const metadata = { title: "How it works | Becomes" };

export default function HowItWorksPage() {
  return (
    <PublicPage title="How it works" intro="Describe the site you want, then refine it in the same canvas.">
      <PublicSection title="Describe what people should do">Name the audience, the pages they need, and the actions they should be able to take. Include your brand and any content you want to use.</PublicSection>
      <PublicSection title="Choose a direction or start generating">Explore design directions if you want to compare ways to present the same brief. The canvas opens after the requested pages pass validation. During provider outages, some briefs can use a built-in layout.</PublicSection>
      <PublicSection title="Make a precise edit">Use the command bar for broad changes. In Target Mode, select the text or component you want to change, then describe the update. Use undo and redo to compare revisions.</PublicSection>
      <PublicSection title="Take the project with you">Export a ZIP from the command bar to download the generated project. Preview data and forms are illustrative and should be replaced or connected to your own services before publishing.</PublicSection>
    </PublicPage>
  );
}
