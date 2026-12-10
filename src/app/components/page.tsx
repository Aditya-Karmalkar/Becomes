import { PublicPage, PublicSection } from "@/components/PublicPage";

export const metadata = { title: "Components | Becomes" };

export default function ComponentsPage() {
  return (
    <PublicPage title="Components" intro="Becomes assembles your pages from editable layouts, content, and interactive controls.">
      <PublicSection title="Page structure">Sections, containers, columns, and grids give content a shared alignment. Headings, buttons, and navigation can be edited individually.</PublicSection>
      <PublicSection title="Product demonstrations">Use a product walkthrough, tabs, or an FAQ when visitors need to explore how something works.</PublicSection>
      <PublicSection title="Workspaces">Tables, boards, schedules, and charts can show sample records. Try creating, editing, or moving records in the generated preview.</PublicSection>
      <PublicSection title="Stores and forms">Catalogs support category filters and a sample shopping bag. Preview forms let you test the interaction inside the browser.</PublicSection>
      <PublicSection title="Docs and tools">A docs reader organizes guides and code examples. Calculators and input-driven tools can update their results in place.</PublicSection>
    </PublicPage>
  );
}
