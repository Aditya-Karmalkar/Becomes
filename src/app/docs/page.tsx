import { PublicPage, PublicSection } from "@/components/PublicPage";

export const metadata = { title: "Docs | Becomes" };

export default function DocsPage() {
  return (
    <PublicPage title="Docs" intro="A quick reference for briefs, canvas edits, and exporting a project.">
      <PublicSection title="Write a brief">
        <p>Specify the audience, required routes, and the main task on each page. For example, ask for a landing page, a separate pricing page, and a workspace where operators can filter a queue.</p>
      </PublicSection>
      <PublicSection title="Edit one element">
        <p>Turn on Target Mode, select an element, then enter a command such as <q>Replace with Request a demo</q>. Select the whole component to change its styling or placement.</p>
      </PublicSection>
      <PublicSection title="Recover a change">
        <p>Undo and redo are available in the command bar. The canvas keeps its session in the current browser tab. Export important work before closing or resetting the tab.</p>
      </PublicSection>
      <PublicSection title="Run an export">
        <p>Extract the ZIP, open the extracted project folder, then run:</p>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-white/15 bg-white/5 p-4 text-sm"><code>{"pnpm install\npnpm dev"}</code></pre>
      </PublicSection>
    </PublicPage>
  );
}
