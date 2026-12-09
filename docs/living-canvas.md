# Living Canvas implementation

The Becomes editor at `/` negotiates an NDJSON response with `/api/transform`. Existing API clients can still receive the complete JSON response. The editor uses the same SiteSpecV2, component tree, patch engine, design tokens, renderer, and ZIP exporter as the previous flow.

## Architecture

- `src/engine/living/protocol.ts`, `lines.ts`, and `client.ts` handle framing, cancellation, phase updates, revisions, and draft state. The client ignores duplicate messages and rejects messages from a different transaction or revision. Only a fully validated commit enters session history. Initial previews use the renderer without writing session history. A cancelled, superseded, or failed request clears its transient state.
- `editPreview.ts` and `src/engine/editing/explicitEdit.ts` handle scoped copy. The model can return a replacement string for a single field. The server chooses the target from the user's selection and passes it through the existing patch engine. The general editor can publish complete, validated copy-only operations. Edits that change a label alongside its destination stay together through commit. Exact word replacements can be applied locally.
- `src/engine/providers/chatStream.ts`, the NIM and OpenRouter adapters, and the generation orchestrator connect provider SSE to the editor's event stream. Initial marketing and editorial drafts can use complete sections from the first page and complete subsequent pages, after dataset and tree checks. Final generation still runs the existing composition, navigation, and quality checks. Groq and Gemini use complete responses and animate the validated result.
- `LiveCopy.tsx`, `textDiff.ts`, `useLayoutMorph.ts`, and `livingCanvas.css` drive the editor animation. Text changes select and replace only changed portions. Short replacements reveal Unicode graphemes and longer copy reveals word boundaries. Existing visible components can move without remounting, and new or removed sections can enter or leave. Color, border, and radius changes use CSS transitions.
- The editor integration lives in `HeroSection.tsx`, `GeneratedSiteCommandDock.tsx`, `sessionStore.tsx`, and the renderer. The shared backdrop hook in `SectionBackdrop.tsx` exposes its own loading, ready, and failure state. It keeps the last decoded image visible during replacement. The existing image route and cache are reused. The exporter includes supported button styling and omits editing UI and temporary effects.

## Verification

| Check | Result |
| --- | --- |
| Living Canvas unit tests | 8 passed, covering fragmented UTF-8, provider SSE, incomplete sections, scoped copy, rollback, cancellation, duplicate or stale messages, and Unicode diffing |
| Desktop and mobile browser tests | All 3 Living Canvas tests passed in Edge. The full browser suite passed 6 of 7 tests. The design lab's fixture pages failed the WCAG contrast check for some navigation and status colors |
| Accessibility | Targeted axe checks passed for accessible button names, form labels, and valid ARIA. The browser test also checked that assistive technology receives committed copy during a transient visual edit |
| TypeScript and lint | Type checking and lint passed on the implementation and its tests |
| Production build | Passed with `node node_modules/next/dist/bin/next build`. This invocation compiled Turbopack, checked TypeScript, and prerendered static routes |
| Full unit suite | 29 of 30 passed. One existing planner expectation requires a hybrid SaaS landing and workspace while the planner normalizes that prompt to marketing |

Browser tests use controlled streams and decoded image fixtures. Live API checks separately confirmed NVIDIA NIM text SSE and an OpenRouter generation stream. The image lifecycle checks did not invoke a paid or external image service.

## Performance measurements

These are local development observations. They include provider and network time and are not averages.

| Run | Acknowledged | First validated content | Final result |
| --- | ---: | ---: | ---: |
| NVIDIA Nemotron Lightning edit over NDJSON | 145 ms | 846 ms | 851 ms |
| Same edit over the existing complete-JSON endpoint | — | — | 879 ms |
| Live single-page OpenRouter generation | 108 ms | 26.876 s | 26.929 s |
| Controlled desktop browser streams | 26–33 ms | 66–78 ms | 177 ms for the committed run |

The live edit exposed text 5 ms before commit. The measured live initial draft preceded commit by 53 ms. These samples show that the end-to-end transport works and that provider output can arrive in a burst. They do not establish a consistent speed improvement. The editor records acknowledgement, first validated text, and final commit measurements in the Performance API.

The renderer caps layout work at 60 nearby nodes and 18 simultaneous layout animations. Short text motion is bounded at 415 ms including selection, and common layout transitions finish within 270 ms. These are configured limits. Frame cost and inference charges were not separately benchmarked. Animation requires no additional model requests or dependencies.

## Remaining limits

- Partial previews depend on the provider emitting complete sections in a compatible order. The workspace, docs, and commerce surfaces currently open after final validation. The first live multi-route request attempted during verification did not produce a complete site.
- Rich code, chart, gallery, and table-row animations, a moving virtual pointer, and a cinematic preference are outside the current implementation. Supported text can reconcile on commit wherever it is wired to LiveCopy. The editor offers a per-run Skip motion control and honors the operating system's reduced-motion preference.
- Browser verification used Edge. The visual layout animation uses the Web Animations API and text segmentation uses `Intl.Segmenter`. The suite did not measure frame pacing across mobile devices or verify Safari and Firefox.
