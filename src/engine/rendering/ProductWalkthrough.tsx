"use client";

import { useRef, useState } from "react";
import { z } from "zod";
import type { ProductExhibit } from "@/engine/design/productExhibit";
import { SectionBackdrop } from "@/engine/rendering/SectionBackdrop";
import { LiveCopy } from "@/engine/living/LiveCopy";
import { useSessionV2 } from "@/engine/state/sessionStore";

const viewsSchema = z.array(z.object({
  label: z.string().trim().min(1).max(32),
  title: z.string().trim().min(1).max(90),
  status: z.string().trim().min(1).max(42),
  detail: z.string().trim().min(1).max(180),
  fields: z.array(z.object({
    label: z.string().trim().min(1).max(38),
    value: z.string().trim().min(1).max(80),
  })).min(2).max(5),
})).min(2).max(4);

export function readProductViews(input: unknown) {
  const result = viewsSchema.safeParse(input);
  return result.success ? result.data : null;
}

export function ProductWalkthrough({ brand, views, exhibit, imagePrompt, nodeId }: {
  brand: string;
  views: z.infer<typeof viewsSchema>;
  exhibit: ProductExhibit;
  imagePrompt?: string;
  nodeId: string;
}) {
  const { currentPath } = useSessionV2();
  const copy = (field: string, text: string) => <LiveCopy page={currentPath} node={nodeId} field={field} text={text} />;
  const [active, setActive] = useState(0);
  const index = Math.min(active, views.length - 1);
  const view = views[index];
  const previousFields = new Map(views[index - 1]?.fields.map(({ label, value }) => [label.trim().toLowerCase(), value]));
  const controls = useRef<HTMLDivElement>(null);

  return (
    <div data-product-stage data-product-exhibit={exhibit}>
      {imagePrompt && <SectionBackdrop prompt={imagePrompt} treatment="product" />}
      <div ref={controls} role="group" aria-label="Preview steps" data-exhibit-controls>
        {views.map((step, i) => (
          <button
            key={step.label + i}
            type="button"
            aria-pressed={i === index}
            onClick={() => setActive(i)}
            data-exhibit-step
          >
            <span>{copy(`demoViews.${i}.label`, step.label)}</span>
            {exhibit === "storyboard" && <small>{copy(`demoViews.${i}.status`, step.status)}</small>}
          </button>
        ))}
      </div>
      <div data-preview-window data-exhibit-record>
        <header data-exhibit-masthead><strong>{copy("windowTitle", brand)}</strong><span>Sample workflow</span></header>
        <div aria-live="polite">
          <div key={index} data-preview-update data-exhibit-detail>
            <div data-exhibit-summary>
              <span data-exhibit-status>{copy(`demoViews.${index}.status`, view.status)}</span>
              <h3>{copy(`demoViews.${index}.title`, view.title)}</h3>
              <p>{copy(`demoViews.${index}.detail`, view.detail)}</p>
            </div>
            <dl data-exhibit-fields>
              {view.fields.map((field, i) => {
                const before = previousFields.get(field.label.trim().toLowerCase());
                return <div key={i} data-exhibit-change={(before !== undefined && before !== field.value) || undefined}>
                  <dt>{copy(`demoViews.${index}.fields.${i}.label`, field.label)}</dt>
                  <dd>{copy(`demoViews.${index}.fields.${i}.value`, field.value)}</dd>
                </div>;
              })}
            </dl>
          </div>
        </div>
        {index + 1 < views.length && (
          <div data-exhibit-next>
            <button type="button" onClick={() => {
              controls.current?.querySelectorAll("button")[index + 1]?.focus({ preventScroll: true });
              setActive(index + 1);
            }}>Next: {views[index + 1].label}</button>
          </div>
        )}
      </div>
    </div>
  );
}
