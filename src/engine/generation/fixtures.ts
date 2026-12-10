import { dnaFromPreset } from "@/engine/design/dna";
import type { SiteSpecV2 } from "@/engine/schemas/siteV2";

export const HOMECARE_SCHEDULER_FIXTURE: SiteSpecV2 = {
  version: "2.0",
  siteId: "fixture-visitly-care",
  revision: 1,
  brandName: "Visitly Care",
  tagline: "Coordinate in-home caregiver shifts, clinical notes, and family updates in real time.",
  surfaceMode: "workspace",
  architecturePlan:
    "Warm operational workspace shell pairing an instant caregiver time-grid scheduler with client care logs and transparent billing.",
  designDNA: dnaFromPreset("portal-amber", {
    accent: "oklch(55% 0.19 250)",
    accentHover: "oklch(48% 0.20 250)",
    accentSoft: "oklch(94% 0.04 250)",
    accentBorder: "oklch(75% 0.12 250)",
    heroStyle: "bento-spotlight",
    displayFont: "jakarta",
    radiusStyle: "soft",
    density: "compact",
    backgroundStyle: "solid",
    visualConcept: "Clean operational dispatch calendar with crisp caregiver availability and client visit cards",
    referenceIds: ["visitly"],
  }),
  navigation: {
    items: [
      { id: "nav-schedule", label: "Dispatch", path: "/", kind: "page" },
      { id: "nav-clients", label: "Care Roster", path: "/roster", kind: "page" },
      { id: "nav-billing", label: "Billing", path: "/billing", kind: "page" },
    ],
    primaryCtaLabel: "Care Roster",
    primaryCtaPath: "/roster",
  },
  pages: [
    {
      id: "page-dispatch",
      path: "/",
      title: "Shift Dispatch",
      surfaceType: "workspace",
      root: {
        id: "root-dispatch",
        type: "Stack",
        props: {},
        children: [
          {
            id: "care-metrics",
            type: "MetricStrip",
            datasetKey: "metrics",
            props: {
              title: "Morning Shift Coverage — Seattle North",
              subtitle: "Illustrative agency dispatch workspace with live interactive shift updates.",
            },
          },
          {
            id: "care-timeline",
            type: "ScheduleTimeline",
            datasetKey: "scheduleSlots",
            props: {
              title: "Daily Caregiver Visit Board",
              subtitle: "Filter by caregiver, toggle accessible list view, or update visit statuses inline.",
              dateLabel: "Tuesday, Dec 5 · Live Shift Window",
            },
          },
          {
            id: "care-footer",
            type: "Footer",
            props: {
              brandName: "Visitly Care",
              tagline: "Calm scheduling software for home-care coordinators.",
              columns: [
                {
                  title: "Operations",
                  links: [
                    { label: "Shift Dispatch", path: "/" },
                    { label: "Care Roster", path: "/roster" },
                  ],
                },
                {
                  title: "Finance",
                  links: [{ label: "Agency Billing", path: "/billing" }],
                },
              ],
            },
          },
        ],
      },
    },
    {
      id: "page-roster",
      path: "/roster",
      title: "Care Roster & Tasks",
      surfaceType: "workspace",
      root: {
        id: "root-roster",
        type: "Stack",
        props: {},
        children: [
          {
            id: "roster-table",
            type: "DataTableCrud",
            datasetKey: "records",
            props: {
              title: "Client Care Plans & Intake Queue",
              subtitle: "Search, update status, or log a new client care plan.",
              entityLabel: "Care Plan",
              allowCreate: true,
              searchPlaceholder: "Filter by client, coordinator, or zone...",
            },
          },
          {
            id: "roster-kanban",
            type: "KanbanBoard",
            datasetKey: "records",
            props: {
              title: "Coordinator Follow-Up Board",
              subtitle: "Move active intake checks across stages.",
            },
          },
        ],
      },
    },
    {
      id: "page-billing",
      path: "/billing",
      title: "Billing & Hours",
      surfaceType: "workspace",
      root: {
        id: "root-care-billing",
        type: "Stack",
        props: {},
        children: [
          {
            id: "care-billing-view",
            type: "BillingView",
            props: {
              planName: "Agency Operations Pro",
              planPrice: "$290/mo",
              cycleLabel: "Annual agency license · 60 active caregivers",
              paymentMethod: "ACH Direct · Chase Business •• 4821",
              usageMeters: [
                { label: "Scheduled Visit Hours", used: 1840, limit: 2400, unit: "hrs" },
                { label: "EVV GPS Check-ins", used: 920, limit: 1000, unit: "logs" },
                { label: "SMS Family Alerts", used: 410, limit: 1500, unit: "msgs" },
              ],
              invoices: [
                { id: "INV-2026-11", date: "Nov 01, 2026", amount: "$290.00", status: "paid" },
                { id: "INV-2026-10", date: "Oct 01, 2026", amount: "$290.00", status: "paid" },
                { id: "INV-2026-09", date: "Sep 01, 2026", amount: "$240.00", status: "pending" },
              ],
            },
          },
        ],
      },
    },
  ],
  datasets: {
    demoDisclaimer: "Illustrative agency schedule data — edits persist only in your browser tab.",
    metrics: [
      { id: "m1", label: "Visits On-Time", value: "98.4%", delta: "+2.1%", series: [94, 95, 96, 97, 98, 98.4] },
      { id: "m2", label: "Active Caregivers", value: "42", delta: "+4", series: [35, 37, 38, 39, 41, 42] },
      { id: "m3", label: "Open Shifts", value: "2", delta: "-5", series: [9, 7, 6, 4, 3, 2] },
      { id: "m4", label: "EVV Verified", value: "100%", delta: "On track", series: [98, 99, 99, 100, 100, 100] },
    ],
    scheduleSlots: [
      {
        id: "slot-1",
        time: "08:30 AM",
        assignee: "Maya Lin, CNA",
        client: "Arthur Pendelton (82)",
        task: "Morning medication & mobility check",
        status: "completed",
        notes: "Blood pressure 122/78 recorded; breakfast completed.",
      },
      {
        id: "slot-2",
        time: "10:15 AM",
        assignee: "Marcus Cole, HHA",
        client: "Evelyn Brooks (79)",
        task: "Post-op physical exercise & dressing",
        status: "active",
        notes: "EVV GPS arrival verified at 10:14 AM.",
      },
      {
        id: "slot-3",
        time: "11:30 AM",
        assignee: "Elena Rostova, RN",
        client: "Harold Vance (86)",
        task: "Wound care & weekly vitals audit",
        status: "scheduled",
        notes: "Bring sterile gauze kit #4B from North depot.",
      },
      {
        id: "slot-4",
        time: "01:00 PM",
        assignee: "Maya Lin, CNA",
        client: "Claire Nakamura (74)",
        task: "Lunch prep & memory companion walk",
        status: "attention",
        notes: "Daughter requested pharmacy pickup confirmation.",
      },
      {
        id: "slot-5",
        time: "02:45 PM",
        assignee: "Devon Brooks, CNA",
        client: "Samuel Ortiz (81)",
        task: "Afternoon respite & hydration log",
        status: "scheduled",
        notes: "Standard 90-minute visit.",
      },
    ],
    records: [
      {
        id: "rec-1",
        name: "Arthur Pendelton",
        category: "Daily Living",
        owner: "Maya Lin, CNA",
        date: "2026-12-05",
        amount: "18 hrs/wk",
        status: "Active",
        stage: "done",
        notes: "Morning mobility + prescription reminders",
      },
      {
        id: "rec-2",
        name: "Evelyn Brooks",
        category: "Post-Surgical",
        owner: "Marcus Cole, HHA",
        date: "2026-12-05",
        amount: "24 hrs/wk",
        status: "In Visit",
        stage: "in-progress",
        notes: "Knee recovery exercises 3x weekly",
      },
      {
        id: "rec-3",
        name: "Claire Nakamura",
        category: "Memory Care",
        owner: "Maya Lin, CNA",
        date: "2026-12-05",
        amount: "15 hrs/wk",
        status: "Needs Call",
        stage: "review",
        notes: "Confirm prescription refill pickup",
      },
      {
        id: "rec-4",
        name: "Robert Whitaker",
        category: "New Intake",
        owner: "Elena Rostova, RN",
        date: "2026-12-06",
        amount: "20 hrs/wk",
        status: "Assessment",
        stage: "backlog",
        notes: "Home safety walkthrough pending",
      },
    ],
    products: [],
    docsSections: [],
  },
  summary: "Loaded Visitly-inspired Home Care Dispatch workspace.",
};

export const SAAS_PLATFORM_FIXTURE: SiteSpecV2 = {
  version: "2.0",
  siteId: "fixture-parcelops",
  revision: 1,
  brandName: "ParcelOps",
  tagline: "Ship warehouse transfers faster with deterministic SLA routing.",
  surfaceMode: "hybrid",
  architecturePlan:
    "Crisp cobalt-accented SaaS homepage paired with a live fulfillment Kanban workspace, interactive pricing tiers, and API quickstart docs.",
  designDNA: dnaFromPreset("cobalt-sky", {
    heroStyle: "centered-beam",
    displayFont: "jakarta",
    radiusStyle: "soft",
    backgroundStyle: "solid",
    visualConcept: "Light precision logistics homepage with live queue telemetry stage and integration flow",
    referenceIds: ["taskgo", "dub"],
  }),
  navigation: {
    items: [
      { id: "nav-home", label: "Product", path: "/", kind: "page" },
      { id: "nav-app", label: "Live Queue", path: "/app", kind: "page" },
      { id: "nav-pricing", label: "Pricing", path: "/pricing", kind: "page" },
      { id: "nav-docs", label: "Docs", path: "/docs", kind: "page" },
    ],
    primaryCtaLabel: "Open Live Queue",
    primaryCtaPath: "/app",
  },
  pages: [
    {
      id: "page-home",
      path: "/",
      title: "Product Overview",
      surfaceType: "marketing",
      root: {
        id: "root-home",
        type: "Stack",
        props: {},
        children: [
          {
            id: "hero-main",
            type: "HeroStage",
            props: {
              eyebrow: "Multi-Carrier Dispatch Engine",
              headline: "Cut warehouse handoff delays in half",
              subheadline:
                "Route cold-chain, freight, and last-mile parcels from one live ruleset instead of juggling six carrier portals.",
              primaryCtaLabel: "Open Live Queue",
              primaryCtaPath: "/app",
              secondaryCtaLabel: "Inspect Pricing",
              secondaryCtaPath: "/pricing",
              heroStyle: "centered-beam",
              mockupTitle: "ParcelOps Live Routing Console",
              mockupSubtitle: "US-West & EU-Central Hubs",
              highlights: [
                "Sub-140ms carrier rate selection",
                "Automated customs manifests",
                "Zero spreadsheet reconciliations",
              ],
              trustLogos: ["Verve Freight", "Kestrel Foods", "Borealis Med", "Tideway Retail", "Northstar Cold"],
            },
          },
          {
            id: "home-features",
            type: "FeatureBento",
            props: {
              eyebrow: "Execution Engine",
              heading: "Built for dispatchers who hate brittle webhooks",
              subheading: "Every carrier rule, label print, and exception escalation lives in one traceable workspace.",
              items: [
                {
                  id: "fb-1",
                  title: "Deterministic Rate Shopping",
                  description: "Evaluate regional parcel zones, cold-pack weight limits, and cutoff times before printing a label.",
                  badge: "Routing",
                  metric: "138ms avg",
                  span: "wide",
                  kind: "telemetry",
                },
                {
                  id: "fb-2",
                  title: "Automated Exception Triage",
                  description: "Flag weather holds and missing customs invoices 6 hours before carrier tender deadlines.",
                  badge: "Alerts",
                  metric: "99.4% SLA",
                  kind: "workflow",
                },
                {
                  id: "fb-3",
                  title: "Unified Audit Ledger",
                  description: "Reconcile dimensional surcharges against quoted manifests automatically every Friday.",
                  badge: "Finance",
                  metric: "-19% spend",
                  kind: "schedule",
                },
                {
                  id: "fb-4",
                  title: "Typed Webhook Replay",
                  description: "Replay missed ERP scan events with one click across staging and production warehouses.",
                  badge: "API",
                  metric: "Zero drops",
                  span: "wide",
                  kind: "code",
                },
              ],
            },
          },
          {
            id: "home-workflow",
            type: "WorkflowDiagram",
            props: {
              eyebrow: "Connected Stack",
              heading: "Sync orders, WMS bins, and carriers without glue scripts",
              subheading: "Keep ERP inventory counts and tracking webhooks aligned across every warehouse bay.",
              centerLabel: "ParcelOps Core",
              leftNodes: ["Shopify Plus Orders", "NetSuite ERP", "Warehouse Scanners"],
              rightNodes: ["UPS & FedEx Ground", "Regional Cold Couriers", "Customer Tracking"],
              steps: [
                { step: "01", title: "Ingest order batch", detail: "Validate weight, hazmat flags, and promise date." },
                { step: "02", title: "Score carrier lanes", detail: "Select lowest-cost lane meeting promised arrival." },
                { step: "03", title: "Dispatch & monitor", detail: "Stream live scan milestones back to support." },
              ],
            },
          },
          {
            id: "home-comparison",
            type: "ComparisonBlock",
            props: {
              eyebrow: "Measured Impact",
              heading: "Replace late-night CSV exports with live dispatch",
              leftTitle: "Manual Portals",
              leftPoints: [
                "Switching four carrier tabs per pallet wave",
                "Surcharge surprises discovered 30 days later",
                "Support teams hunting tracking numbers in Slack",
                "No fallback rule when a regional hub stalls",
              ],
              rightTitle: "With ParcelOps",
              rightPoints: [
                "Unified wave routing under 150ms per order",
                "Pre-tender invoice checks before label generation",
                "Live timeline embedded directly in customer tickets",
                "Automatic carrier failover on weather advisories",
              ],
              testimonials: [
                {
                  quote: "We cut daily wave release time from 75 minutes to 11 minutes across three fulfillment centers.",
                  author: "Hannah Takahashi",
                  role: "VP Operations, Kestrel Foods",
                  metricBadge: "-85% wave time",
                },
                {
                  quote: "Audit disputes paid for the platform in week three by catching duplicate fuel surcharges.",
                  author: "David Kowalski",
                  role: "Logistics Director, Borealis Med",
                  metricBadge: "$48k saved",
                },
              ],
            },
          },
          {
            id: "home-cta",
            type: "CtaBand",
            props: {
              eyebrow: "Ready in 20 minutes",
              heading: "Test your next warehouse wave inside the live queue",
              subheading: "Inspect interactive shipment rows, Kanban triage, and API webhooks right here.",
              primaryLabel: "Open Live Queue",
              primaryPath: "/app",
              secondaryLabel: "Read API Docs",
              secondaryPath: "/docs",
              variant: "accent",
            },
          },
          {
            id: "home-footer",
            type: "Footer",
            props: {
              brandName: "ParcelOps",
              tagline: "Deterministic multi-carrier dispatch software.",
              columns: [
                {
                  title: "Platform",
                  links: [
                    { label: "Overview", path: "/" },
                    { label: "Live Queue", path: "/app" },
                  ],
                },
                {
                  title: "Resources",
                  links: [
                    { label: "Pricing", path: "/pricing" },
                    { label: "API Docs", path: "/docs" },
                  ],
                },
              ],
            },
          },
        ],
      },
    },
    {
      id: "page-app",
      path: "/app",
      title: "Live Fulfillment Queue",
      surfaceType: "workspace",
      root: {
        id: "root-app",
        type: "Stack",
        props: {},
        children: [
          {
            id: "app-metrics",
            type: "MetricStrip",
            datasetKey: "metrics",
            props: {
              title: "ParcelOps Fulfillment Console",
              subtitle: "Interactive demo dataset — create, filter, or advance shipment stages.",
            },
          },
          {
            id: "app-table",
            type: "DataTableCrud",
            datasetKey: "records",
            props: {
              title: "Active Wave Manifests",
              subtitle: "Click any status pill to advance or add a custom shipment manifest.",
              entityLabel: "Shipment",
              allowCreate: true,
              searchPlaceholder: "Search lane, warehouse, or shipment...",
            },
          },
          {
            id: "app-kanban",
            type: "KanbanBoard",
            datasetKey: "records",
            props: {
              title: "Exception & Dispatch Pipeline",
              subtitle: "Move manifests across intake, packed, QA review, and tendered.",
            },
          },
        ],
      },
    },
    {
      id: "page-pricing",
      path: "/pricing",
      title: "Pricing",
      surfaceType: "marketing",
      root: {
        id: "root-pricing",
        type: "Stack",
        props: {},
        children: [
          {
            id: "pricing-main",
            type: "PricingSection",
            props: {
              eyebrow: "Transparent Plans",
              heading: "Predictable pricing per warehouse, not per label surprise",
              subheading: "Start in one facility and expand to regional cold-chain hubs anytime.",
              annualDiscountLabel: "Save 20%",
              tiers: [
                {
                  name: "Starter Hub",
                  monthlyPrice: "$199",
                  annualPrice: "$159",
                  description: "For growing brands running a single warehouse.",
                  features: [
                    "Up to 15,000 labels / month",
                    "4 connected carrier accounts",
                    "CSV + Webhook rate audit",
                    "Email & ticket tracking links",
                  ],
                  ctaLabel: "Try Live Workspace",
                },
                {
                  name: "Growth Multi-Site",
                  monthlyPrice: "$490",
                  annualPrice: "$392",
                  description: "Multi-warehouse rate shopping and automated failover.",
                  features: [
                    "Up to 100,000 labels / month",
                    "Unlimited regional carriers",
                    "Automated surcharge disputes",
                    "Priority Slack engineering channel",
                    "Dedicated sandbox replay environment",
                  ],
                  ctaLabel: "Launch Growth Demo",
                  highlighted: true,
                },
                {
                  name: "Enterprise Fleet",
                  monthlyPrice: "$1,450",
                  annualPrice: "$1,160",
                  description: "Custom SLA enforcement, ERP sync, and SSO.",
                  features: [
                    "Unlimited fulfillment volume",
                    "NetSuite & SAP bi-directional sync",
                    "SOC 2 audit trail export",
                    "Dedicated logistics architect",
                  ],
                  ctaLabel: "Contact Sales",
                },
              ],
            },
          },
          {
            id: "pricing-faq",
            type: "FaqAccordion",
            props: {
              heading: "Frequently Asked Questions",
              items: [
                {
                  q: "Do we bring our own negotiated carrier rates?",
                  a: "Yes. Connect existing UPS, FedEx, DHL, or regional courier credentials directly with zero markup.",
                },
                {
                  q: "How fast is label generation during peak waves?",
                  a: "Average batch rate selection and PDF/ZPL label generation completes in under 140ms per parcel.",
                },
                {
                  q: "Can we test rule changes before going live?",
                  a: "Every rule runs inside Replay Mode against last week's shipments before touching live labels.",
                },
              ],
            },
          },
          {
            id: "pricing-contact",
            type: "ContactForm",
            props: {
              heading: "Talk with a fulfillment architect",
              subheading: "Simulated demo form — validates cleanly without sending external requests.",
              submitLabel: "Request Sandbox Walkthrough",
              companySizes: ["1-2 Warehouses", "3-8 Warehouses", "9+ Global Hubs"],
            },
          },
        ],
      },
    },
    {
      id: "page-docs",
      path: "/docs",
      title: "API Documentation",
      surfaceType: "docs",
      root: {
        id: "root-docs",
        type: "Stack",
        props: {},
        children: [
          {
            id: "docs-reader",
            type: "DocsReader",
            datasetKey: "docsSections",
            props: {
              brandName: "ParcelOps",
              version: "v2.4",
              intro: "Typed REST and webhook primitives for rate selection, wave batching, and label generation.",
            },
          },
        ],
      },
    },
  ],
  datasets: {
    demoDisclaimer: "Sample warehouse manifests — mutations stay local to your browser tab.",
    metrics: [
      { id: "m1", label: "Wave Speed", value: "138 ms", delta: "-22 ms", series: [195, 180, 168, 154, 142, 138] },
      { id: "m2", label: "On-Time SLA", value: "99.4%", delta: "+0.8%", series: [97.8, 98.1, 98.6, 99.0, 99.2, 99.4] },
      { id: "m3", label: "Active Waves", value: "18", delta: "+3", series: [11, 12, 14, 15, 17, 18] },
      { id: "m4", label: "Disputes Caught", value: "$14.2k", delta: "This mo", series: [4, 6, 8, 10, 12, 14.2] },
    ],
    records: [
      {
        id: "shp-101",
        name: "Wave #884 · Cold-Chain West",
        category: "Biotech Cold",
        owner: "Reno Hub #2",
        date: "2026-12-05",
        amount: "$1,840",
        status: "Tendered",
        stage: "done",
        notes: "28 insulated parcels routed via OnTrac Priority",
      },
      {
        id: "shp-102",
        name: "Wave #885 · Retail Restock",
        category: "Ground Parcel",
        owner: "Columbus Hub",
        date: "2026-12-05",
        amount: "$920",
        status: "Packed",
        stage: "in-progress",
        notes: "Awaiting final dock scan on Bay 4",
      },
      {
        id: "shp-103",
        name: "Wave #886 · EU Customs Hold",
        category: "Cross-Border",
        owner: "Rotterdam Hub",
        date: "2026-12-05",
        amount: "$3,110",
        status: "Needs HS Code",
        stage: "review",
        notes: "HS tariff check flagged 2 SKU lines",
      },
      {
        id: "shp-104",
        name: "Wave #887 · Same-Day Metro",
        category: "Courier",
        owner: "Brooklyn Micro",
        date: "2026-12-05",
        amount: "$465",
        status: "Queued",
        stage: "backlog",
        notes: "Scheduled pickup 14:30 EST",
      },
    ],
    products: [],
    docsSections: [
      {
        id: "quickstart",
        title: "1. Rate Quote & Label Dispatch",
        summary: "Send normalized package dimensions and desired arrival window; ParcelOps evaluates negotiated lanes and returns a ready-to-print ZPL/PDF payload.",
        calloutKind: "note",
        calloutText: "Idempotency keys are enforced for 24 hours on POST /v2/dispatches to prevent duplicate carrier charges.",
        codeTitle: "dispatch.ts",
        codeSnippet: `const res = await fetch("https://api.parcelops.example/v2/dispatches", {\n  method: "POST",\n  headers: { Authorization: "Bearer po_live_..." },\n  body: JSON.stringify({ orderId: "ORD-9041", sla: "next_day_air" })\n});`,
      },
      {
        id: "webhooks",
        title: "2. Carrier Exception Webhooks",
        summary: "Verify HMAC-SHA256 signatures before updating internal order state when carriers emit delay or customs events.",
        calloutKind: "warning",
        calloutText: "Always validate the X-ParcelOps-Signature header with raw request bytes before JSON parsing.",
        codeTitle: "verify-webhook.ts",
        codeSnippet: `import { verifySignature } from "@parcelops/sdk";\nconst event = verifySignature(rawBody, req.headers["x-parcelops-signature"]);`,
      },
      {
        id: "failover",
        title: "3. Hub Weather Failover Rules",
        summary: "Automatically shift lanes from air to regional ground hubs when origin airports hit severe weather advisories.",
        calloutKind: "danger",
        calloutText: "Bypassing temperature bounds on cold-chain rules disables automated dry-ice buffer checks.",
      },
    ],
    scheduleSlots: [],
  },
  summary: "Loaded ParcelOps Hybrid SaaS + Workspace showcase.",
};

export const FINTECH_TREASURY_FIXTURE: SiteSpecV2 = {
  version: "2.0",
  siteId: "fixture-ledgerline",
  revision: 1,
  brandName: "Ledgerline",
  tagline: "Programmable treasury accounts and instant multi-currency sweeps.",
  surfaceMode: "hybrid",
  architecturePlan:
    "Deep obsidian developer treasury stage paired with a crisp interactive transfer ledger and billing portal.",
  designDNA: dnaFromPreset("midnight-cobalt", {
    heroStyle: "shader-terminal",
    displayFont: "space-grotesk",
    radiusStyle: "soft",
    backgroundStyle: "hairline-grid",
    visualConcept: "Deep night navy canvas with electric cobalt terminal glow and precise ledger tables",
    referenceIds: ["magusd", "paytio"],
  }),
  navigation: {
    items: [
      { id: "nav-home", label: "Treasury", path: "/", kind: "page" },
      { id: "nav-app", label: "Ledger", path: "/app", kind: "page" },
      { id: "nav-billing", label: "Billing", path: "/billing", kind: "page" },
    ],
    primaryCtaLabel: "Inspect Ledger",
    primaryCtaPath: "/app",
  },
  pages: [
    {
      id: "page-home",
      path: "/",
      title: "Programmable Treasury",
      surfaceType: "marketing",
      root: {
        id: "root-fin-home",
        type: "Stack",
        props: {},
        children: [
          {
            id: "fin-hero",
            type: "HeroStage",
            props: {
              eyebrow: "Treasury Infrastructure API",
              headline: "Automate idle cash sweeps in five lines",
              subheadline:
                "Move surplus operating balances across USD, EUR, and T-bill vaults via a single typed ledger API.",
              primaryCtaLabel: "Inspect Live Ledger",
              primaryCtaPath: "/app",
              secondaryCtaLabel: "View Billing Portal",
              secondaryCtaPath: "/billing",
              heroStyle: "shader-terminal",
              codeSnippet: {
                title: "sweep.ts",
                language: "typescript",
                code: `import { TreasuryClient } from "@ledgerline/sdk";\n\nconst client = new TreasuryClient({ env: "sandbox" });\nconst sweep = await client.sweeps.schedule({\n  sourceAccount: "acct_operating_usd",\n  targetVault: "vault_ust_overnight",\n  floorAmountCents: 250_000_00,\n});\nconsole.log(sweep.estimatedYieldBps);`,
              },
              highlights: ["4.82% overnight sweep yield", "Same-day Fedwire & SEPA", "SOC 2 Type II ledger proofs"],
              trustLogos: ["Metricon", "Clearport", "Basalt Pay", "Northridge", "Cinder AI"],
            },
          },
          {
            id: "fin-tabs",
            type: "InteractiveTabs",
            props: {
              eyebrow: "Ledger Primitives",
              heading: "Inspect how balance locks, sweeps, and FX quotes execute",
              tabs: [
                {
                  id: "tab-sweeps",
                  label: "Overnight Sweeps",
                  title: "Keep working capital liquid until cutoff",
                  description: "Rules sweep surplus funds after 5 PM local time and return liquidity before morning payroll.",
                  bullets: [
                    "Zero manual wire approvals required",
                    "Immutable double-entry journal entries",
                    "Per-entity floor thresholds",
                  ],
                  previewMetric: "4.82% APY",
                },
                {
                  id: "tab-fx",
                  label: "FX Treasury",
                  title: "Lock transparent mid-market conversions",
                  description: "Fund European vendor payouts directly from USD reserve accounts with fixed spread transparency.",
                  bullets: [
                    "Live EUR, GBP, CAD settlement rails",
                    "Real-time rate expiry locks",
                    "Consolidated IFRS export",
                  ],
                  previewMetric: "6 bps spread",
                },
              ],
            },
          },
          {
            id: "fin-bento",
            type: "FeatureBento",
            props: {
              eyebrow: "Finance Automation",
              heading: "Spend controls, sweeps, and ledger close in one system",
              subheading: "Eliminate manual month-end CSV exports with programmable approval limits and instant ERP sync.",
              items: [
                {
                  id: "fb-spend",
                  title: "Policy-Backed Corporate Cards",
                  description: "Issue vendor-locked virtual cards with automatic receipt matching before expense approval.",
                  badge: "Cards",
                  metric: "100% receipt match",
                  span: "wide",
                  kind: "workflow",
                },
                {
                  id: "fb-yield",
                  title: "Overnight Treasury Yield",
                  description: "Auto-sweep idle USD balances into liquid T-bill accounts above your operating floor.",
                  badge: "Treasury",
                  metric: "4.82% APY",
                  kind: "telemetry",
                },
                {
                  id: "fb-erp",
                  title: "Continuous GL Reconciliation",
                  description: "Map merchant codes and department tags straight into NetSuite and QuickBooks.",
                  badge: "Accounting",
                  metric: "3x faster close",
                  kind: "schedule",
                },
                {
                  id: "fb-sdk",
                  title: "Idempotent Payout Webhooks",
                  description: "Verify dual-approval signatures cleanly across multi-entity vendor batches.",
                  badge: "API",
                  metric: "200 OK",
                  span: "wide",
                  kind: "code",
                },
              ],
            },
          },
          {
            id: "fin-workflow",
            type: "WorkflowDiagram",
            props: {
              eyebrow: "ERP & Banking Mesh",
              heading: "Connect banks, HRIS rosters, and ledgers automatically",
              centerLabel: "Ledgerline Core",
              leftNodes: ["Operating Bank Accounts", "Rippling & Workday HR", "Corporate Card Swipes"],
              rightNodes: ["T-Bill Reserve Vaults", "NetSuite General Ledger", "Real-Time Slack Approvals"],
            },
          },
          {
            id: "fin-cta",
            type: "CtaBand",
            props: {
              eyebrow: "Ready in minutes",
              heading: "Inspect live sweeps, dual approvals, and billing usage",
              subheading: "Explore the interactive demo ledger and invoice history right in this tab.",
              primaryLabel: "Inspect Live Ledger",
              primaryPath: "/app",
              secondaryLabel: "View Billing Portal",
              secondaryPath: "/billing",
              variant: "accent",
            },
          },
          {
            id: "fin-footer",
            type: "Footer",
            props: {
              brandName: "Ledgerline",
              tagline: "Programmable corporate treasury infrastructure.",
              columns: [
                {
                  title: "Product",
                  links: [
                    { label: "Treasury SDK", path: "/" },
                    { label: "Live Ledger", path: "/app" },
                  ],
                },
                {
                  title: "Account",
                  links: [{ label: "Billing & Invoices", path: "/billing" }],
                },
              ],
            },
          },
        ],
      },
    },
    {
      id: "page-app",
      path: "/app",
      title: "Treasury Ledger",
      surfaceType: "workspace",
      root: {
        id: "root-fin-app",
        type: "Stack",
        props: {},
        children: [
          {
            id: "fin-metrics",
            type: "MetricStrip",
            datasetKey: "metrics",
            props: {
              title: "Treasury Account Balances (Demo)",
              subtitle: "Illustrative corporate sweep balances across reserve vaults.",
            },
          },
          {
            id: "fin-table",
            type: "DataTableCrud",
            datasetKey: "records",
            props: {
              title: "Pending & Settled Treasury Transfers",
              subtitle: "Filter transfers or create a simulated sweep instruction.",
              entityLabel: "Transfer",
              allowCreate: true,
              searchPlaceholder: "Filter counterparty or vault...",
            },
          },
        ],
      },
    },
    {
      id: "page-billing",
      path: "/billing",
      title: "Billing Portal",
      surfaceType: "workspace",
      root: {
        id: "root-fin-billing",
        type: "Stack",
        props: {},
        children: [
          {
            id: "fin-billing-view",
            type: "BillingView",
            props: {
              planName: "Scale Treasury API",
              planPrice: "$450/mo",
              cycleLabel: "Monthly platform tier + basis-point volume",
              paymentMethod: "Corporate Visa •• 9012",
              usageMeters: [
                { label: "API Sweep Calls", used: 42800, limit: 50000, unit: "calls" },
                { label: "Connected Bank Entities", used: 9, limit: 10, unit: "entities" },
                { label: "Webhook Deliveries", used: 185000, limit: 500000, unit: "events" },
              ],
              invoices: [
                { id: "LED-992", date: "Dec 01, 2026", amount: "$450.00", status: "paid" },
                { id: "LED-951", date: "Nov 01, 2026", amount: "$450.00", status: "paid" },
                { id: "LED-910", date: "Oct 01, 2026", amount: "$410.00", status: "failed" },
              ],
            },
          },
        ],
      },
    },
  ],
  datasets: {
    demoDisclaimer: "Simulated sandbox balances — not connected to live banking rails.",
    metrics: [
      { id: "fm1", label: "Liquid Reserves", value: "$4.82M", delta: "+6.4%", series: [4.1, 4.3, 4.5, 4.6, 4.75, 4.82] },
      { id: "fm2", label: "Overnight Yield", value: "4.82%", delta: "T-Bill", series: [4.75, 4.78, 4.8, 4.81, 4.82, 4.82] },
      { id: "fm3", label: "Settlement Time", value: "42 sec", delta: "Fedwire", series: [65, 58, 50, 48, 44, 42] },
      { id: "fm4", label: "Failed Sweeps", value: "0", delta: "100% ok", series: [1, 0, 0, 0, 0, 0] },
    ],
    records: [
      {
        id: "tx-1",
        name: "USD Operating -> T-Bill Vault",
        category: "Sweep",
        owner: "Automated Rule #4",
        date: "2026-12-05",
        amount: "$640,000",
        status: "Settled",
        stage: "done",
        notes: "Overnight liquidity target reached",
      },
      {
        id: "tx-2",
        name: "EUR Vendor Batch · Munich",
        category: "SEPA Wire",
        owner: "Treasury Desk",
        date: "2026-12-05",
        amount: "€128,400",
        status: "Clearing",
        stage: "in-progress",
        notes: "Locked mid-market FX spot rate",
      },
      {
        id: "tx-3",
        name: "Payroll Reserve Top-up",
        category: "Internal",
        owner: "Finance Ops",
        date: "2026-12-06",
        amount: "$315,000",
        status: "Dual Approval",
        stage: "review",
        notes: "Awaiting CFO counter-signature",
      },
    ],
    products: [],
    docsSections: [],
    scheduleSlots: [],
  },
  summary: "Loaded Ledgerline Dark Developer Treasury fixture.",
};

export const SPEND_MANAGEMENT_FIXTURE: SiteSpecV2 = {
  ...structuredClone(FINTECH_TREASURY_FIXTURE),
  siteId: "fixture-spendwell",
  brandName: "Spendwell",
  tagline: "Control company spend from card issue through month-end close.",
  surfaceMode: "hybrid",
  architecturePlan:
    "Light finance SaaS marketing site with a joined-up card and transaction preview, plain feature rows, and a practical spend workspace.",
  designDNA: dnaFromPreset("warm-terracotta", {
    accent: "oklch(47% 0.10 154)",
    accentHover: "oklch(41% 0.10 154)",
    accentSoft: "oklch(94% 0.025 154)",
    accentBorder: "oklch(74% 0.07 154)",
    accentForeground: "#FFFFFF",
    heroStyle: "centered-beam",
    displayFont: "instrument-sans",
    bodyFont: "instrument-sans",
    radiusStyle: "sharp",
    backgroundStyle: "hairline-grid",
    density: "balanced",
    visualConcept: "Warm paper and ink finance site with a composed card controls product preview and quiet evergreen details",
    referenceIds: ["palio-finance-marketing"],
  }),
  navigation: {
    items: [
      { id: "nav-product", label: "Product", path: "/", kind: "page" },
      { id: "nav-workspace", label: "Workspace", path: "/app", kind: "page" },
    ],
    primaryCtaLabel: "Open workspace",
    primaryCtaPath: "/app",
  },
  pages: [
    {
      id: "spend-home",
      path: "/",
      title: "Spend Management",
      surfaceType: "marketing",
      root: {
        id: "spend-home-root",
        type: "Stack",
        props: {},
        children: [
          {
            id: "spend-hero",
            type: "HeroStage",
            props: {
              eyebrow: "Corporate cards and expense controls",
              headline: "Control every dollar your team spends",
              subheadline: "Issue company cards, set approval policies, and match receipts without chasing spreadsheets at close.",
              primaryCtaLabel: "Open workspace",
              primaryCtaPath: "/app",
              secondaryCtaLabel: "See card controls",
              secondaryCtaPath: "/#features",
              heroStyle: "split-showcase",
              mockupTitle: "Spend controls",
              mockupSubtitle: "Cards · policies · receipts",
              highlights: ["Virtual and physical cards", "Approvals by policy", "Automatic receipt matching"],
              trustLogos: [],
            },
          },
          {
            id: "spend-features",
            type: "FeatureBento",
            props: {
              eyebrow: "The control layer for company spend",
              heading: "Make every purchase easier to account for",
              subheading: "Card policy, receipt capture, and close stay connected from the first swipe.",
              items: [
                { id: "spend-feature-cards", title: "Cards with clear limits", description: "Issue physical or virtual cards by person, vendor, team, and budget.", metric: "Per card", kind: "workflow" },
                { id: "spend-feature-approvals", title: "Approvals before spend", description: "Route purchases to the right approver when a policy needs a second look.", metric: "By policy", kind: "schedule" },
                { id: "spend-feature-receipts", title: "Receipts matched automatically", description: "Keep card transactions and receipts together as purchases arrive.", metric: "Live match", kind: "telemetry" },
                { id: "spend-feature-close", title: "A cleaner month-end close", description: "Give finance a categorized, reviewable ledger before books are due.", metric: "Ready to review", kind: "code" },
              ],
            },
          },
          {
            id: "spend-footer",
            type: "Footer",
            props: {
              brandName: "Spendwell",
              tagline: "Corporate spend controls for growing teams.",
              columns: [
                { title: "Product", links: [{ label: "Spend controls", path: "/" }, { label: "Workspace", path: "/app" }] },
                { title: "Company", links: [{ label: "Contact", path: "/app" }] },
              ],
            },
          },
        ],
      },
    },
    {
      id: "spend-app",
      path: "/app",
      title: "Spend Workspace",
      surfaceType: "workspace",
      root: {
        id: "spend-app-root",
        type: "Stack",
        props: {},
        children: [
          {
            id: "spend-metrics",
            type: "MetricStrip",
            datasetKey: "metrics",
            props: { title: "Spend at a glance", subtitle: "Illustrative company card and expense activity." },
          },
          {
            id: "spend-records",
            type: "DataTableCrud",
            datasetKey: "records",
            props: {
              title: "Recent transactions",
              subtitle: "Search transactions and review receipt or approval status.",
              entityLabel: "Transaction",
              allowCreate: true,
              searchPlaceholder: "Search merchant or cardholder",
            },
          },
        ],
      },
    },
  ],
  datasets: {
    demoDisclaimer: "Illustrative spend and card activity; no real company transactions are shown.",
    metrics: [
      { id: "spend-m1", label: "Monthly spend", value: "$284,600", delta: "+4.2%", series: [36, 42, 38, 51, 58, 61] },
      { id: "spend-m2", label: "Active cards", value: "86", delta: "+8", series: [62, 68, 70, 73, 80, 86] },
      { id: "spend-m3", label: "Pending receipts", value: "23", delta: "-11", series: [42, 37, 34, 30, 26, 23] },
      { id: "spend-m4", label: "Policy compliance", value: "98.4%", delta: "+1.1%", series: [92, 93, 95, 94, 97, 98] },
    ],
    records: [
      { id: "txn-1042", name: "Northstar Cloud", category: "Software", owner: "Priya Sharma", date: "2026-12-04", amount: "$2,480", status: "Receipt matched", stage: "done", notes: "Infrastructure plan renewal" },
      { id: "txn-1043", name: "Fieldwork Travel", category: "Travel", owner: "Marcus Chen", date: "2026-12-05", amount: "$684", status: "Needs approval", stage: "review", notes: "Client visit airfare" },
      { id: "txn-1044", name: "Studio Supply Co.", category: "Equipment", owner: "Elena Rodriguez", date: "2026-12-05", amount: "$312", status: "Receipt missing", stage: "in-progress", notes: "Design team supplies" },
      { id: "txn-1045", name: "Parcel Works", category: "Shipping", owner: "Aisha Patel", date: "2026-12-06", amount: "$146", status: "Policy approved", stage: "done", notes: "Customer return labels" },
    ],
    products: [],
    docsSections: [],
    scheduleSlots: [],
  },
  summary: "Loaded light spend-management SaaS fallback fixture.",
};

export const COMMERCE_STORE_FIXTURE: SiteSpecV2 = {
  version: "2.0",
  siteId: "fixture-koto-studio",
  revision: 1,
  brandName: "Koto Objects",
  tagline: "Tactile aluminum desk instruments and quiet architectural lamps.",
  surfaceMode: "commerce",
  architecturePlan:
    "Warm terracotta editorial storefront with category filtering, swatch cards, and an interactive persistent slide-over bag.",
  designDNA: dnaFromPreset("warm-terracotta", {
    heroStyle: "scenic-horizon",
    displayFont: "newsreader",
    radiusStyle: "soft",
    backgroundStyle: "solid",
    visualConcept: "Warm tactile retail presentation with crisp typography and clean interactive bag",
    referenceIds: ["haven"],
  }),
  navigation: {
    items: [
      { id: "nav-shop", label: "Catalog", path: "/", kind: "page" },
      { id: "nav-craft", label: "Materials", path: "/materials", kind: "page" },
    ],
    primaryCtaLabel: "Browse Objects",
    primaryCtaPath: "/",
  },
  pages: [
    {
      id: "page-shop",
      path: "/",
      title: "Object Catalog",
      surfaceType: "commerce",
      root: {
        id: "root-shop",
        type: "Stack",
        props: {},
        children: [
          {
            id: "shop-hero",
            type: "HeroStage",
            props: {
              eyebrow: "Edition 09 · Kyoto & Portland",
              headline: "Desk tools machined to outlast software",
              subheadline: "Anodized 6061 aluminum lamps, brass trays, and weighted cable docks finished in small numbered batches.",
              primaryCtaLabel: "Explore Catalog",
              primaryCtaPath: "/#shop-catalog",
              secondaryCtaLabel: "Material Notes",
              secondaryCtaPath: "/materials",
              heroStyle: "scenic-horizon",
              highlights: ["Free repair guarantee", "Plastic-free molded pulp packaging", "Ships in 48 hours"],
              trustLogos: ["Monocle", "Wallpaper*", "Dezeen", "Kinfolk"],
            },
          },
          {
            id: "shop-catalog",
            type: "CommerceCatalog",
            datasetKey: "products",
            props: {
              heading: "Edition 09 Collection",
              subheading: "Filter by object category and test the live shopping bag drawer.",
            },
          },
          {
            id: "shop-footer",
            type: "Footer",
            props: {
              brandName: "Koto Objects",
              tagline: "Quiet architectural tools for focused desks.",
              columns: [
                { title: "Store", links: [{ label: "Collection", path: "/" }] },
                { title: "Studio", links: [{ label: "Materials", path: "/materials" }] },
              ],
            },
          },
        ],
      },
    },
    {
      id: "page-materials",
      path: "/materials",
      title: "Materials & Guarantee",
      surfaceType: "editorial",
      root: {
        id: "root-materials",
        type: "Stack",
        props: {},
        children: [
          {
            id: "mat-comparison",
            type: "ComparisonBlock",
            props: {
              eyebrow: "Machined Permanence",
              heading: "Why bead-blasted aluminum beats painted plastic",
              leftTitle: "Disposable Accessories",
              leftPoints: [
                "Thin ABS shells that crack at hinges",
                "Glued batteries impossible to service",
                "Glossy coatings that scuff in weeks",
                "High-glare unshielded LEDs",
              ],
              rightTitle: "Koto Standard",
              rightPoints: [
                "Solid CNC aluminum & brushed brass",
                "Standard Torx fasteners for full repair",
                "Matte ceramic bead-blast anodization",
                "CRI 97 warm-dim optics (2700K–4000K)",
              ],
              testimonials: [
                {
                  quote: "The Cantilever Lamp sits silently on my drafting table without a single visible screw.",
                  author: "Sora Watanabe",
                  role: "Principal Architect, Studio K",
                  metricBadge: "CRI 97",
                },
              ],
            },
          },
          {
            id: "mat-faq",
            type: "FaqAccordion",
            props: {
              heading: "Shipping & Repairs",
              items: [
                { q: "Are replacement LED diffusers stocked?", a: "Yes, every optic board is modular and stocked for 10 years." },
                { q: "Is checkout live?", a: "No — this interactive storefront demonstrates filtering and cart behavior locally." },
              ],
            },
          },
        ],
      },
    },
  ],
  datasets: {
    demoDisclaimer: "Interactive catalog demo — cart selections remain inside this browser tab.",
    records: [],
    metrics: [],
    scheduleSlots: [],
    docsSections: [],
    products: [
      {
        id: "prd-1",
        name: "Cantilever Task Lamp",
        category: "Lighting",
        price: 265,
        badge: "Edition 09",
        description: "Stepless brass dimmer dial with CRI 97 warm-spectrum diffuser.",
        swatch: "#C2593F",
      },
      {
        id: "prd-2",
        name: "Monolith Pen Tray",
        category: "Deskware",
        price: 88,
        badge: "In Stock",
        description: "Milled from a single billet of bead-blasted dark bronze aluminum.",
        swatch: "#3D352E",
      },
      {
        id: "prd-3",
        name: "Weighted Cable Anchor",
        category: "Hardware",
        price: 54,
        description: "Silicone-footed steel block holding up to three braided USB-C leads.",
        swatch: "#7C847C",
      },
      {
        id: "prd-4",
        name: "Acoustic Felt Desk Pad",
        category: "Deskware",
        price: 96,
        badge: "New",
        description: "Pressed 4mm German merino wool mat with stitched leather corner edge.",
        swatch: "#B7A691",
      },
    ],
  },
  summary: "Loaded Koto Objects Commerce Storefront fixture.",
};

export const EDITORIAL_PORTFOLIO_FIXTURE: SiteSpecV2 = {
  version: "2.0",
  siteId: "fixture-soren-motion",
  revision: 1,
  brandName: "Soren Studio",
  tagline: "Kinetic identity systems, broadcast title sequences, and interactive product films.",
  surfaceMode: "editorial",
  architecturePlan:
    "Editorial studio monograph featuring a showcase reel hero, craft capability bento, production approach comparison, and an interactive reel archive.",
  designDNA: dnaFromPreset("warm-terracotta", {
    heroStyle: "scenic-horizon",
    displayFont: "fraunces",
    radiusStyle: "sharp",
    backgroundStyle: "solid",
    visualConcept: "Expressive editorial monograph with generous whitespace and framed motion reels",
    referenceIds: ["haven"],
  }),
  navigation: {
    items: [
      { id: "nav-work", label: "Selected Work", path: "/", kind: "page" },
      { id: "nav-archive", label: "Reel Index", path: "/work", kind: "page" },
      { id: "nav-inquire", label: "Book Studio", path: "/contact", kind: "page" },
    ],
    primaryCtaLabel: "Explore Reels",
    primaryCtaPath: "/work",
  },
  pages: [
    {
      id: "page-work",
      path: "/",
      title: "Selected Work",
      surfaceType: "editorial",
      root: {
        id: "root-editorial",
        type: "Stack",
        props: {},
        children: [
          {
            id: "ed-hero",
            type: "HeroStage",
            props: {
              eyebrow: "Motion Direction · Copenhagen & Remote",
              headline: "Motion systems built to carry products",
              subheadline:
                "Launch films, interactive Rive/WebGL sequences, and kinetic design languages for software and hardware teams.",
              primaryCtaLabel: "Browse Reel Index",
              primaryCtaPath: "/work",
              secondaryCtaLabel: "Commission a Film",
              secondaryCtaPath: "/contact",
              heroStyle: "scenic-horizon",
              highlights: [
                "60fps frame-accurate storyboards",
                "Delivered in After Effects + Rive source",
                "Two-week sprint turnaround",
              ],
              trustLogos: ["Verve Labs", "Kestrel Audio", "Fieldnote", "Monolith", "Solstice"],
            },
          },
          {
            id: "ed-bento",
            type: "FeatureBento",
            props: {
              eyebrow: "Craft Disciplines",
              heading: "Directed from storyboard frame to browser runtime",
              subheading: "Every motion piece ships with timing curves, sound stems, and interactive handoff files.",
              items: [
                {
                  id: "ed-b1",
                  title: "Product Launch Films",
                  description: "90-second choreographed UI & 3D object reveals timed to bespoke acoustic percussion.",
                  badge: "Direction",
                  metric: "24 fps / 4K",
                  span: "wide",
                  kind: "chart",
                },
                {
                  id: "ed-b2",
                  title: "Interactive UI Choreography",
                  description: "Micro-state physics exported directly to React, CSS springs, and Rive state machines.",
                  badge: "Runtime",
                  metric: "120Hz",
                  kind: "telemetry",
                },
                {
                  id: "ed-b3",
                  title: "Broadcast & Title Systems",
                  description: "Variable-font motion templates engineered for conference keynotes and editorial series.",
                  badge: "Identity",
                  metric: "16:9 / 9:16",
                  kind: "schedule",
                },
              ],
            },
          },
          {
            id: "ed-compare",
            type: "ComparisonBlock",
            props: {
              eyebrow: "Working Model",
              heading: "Direct senior direction, zero agency layers",
              leftTitle: "Traditional Production House",
              leftPoints: [
                "Multi-month vendor handoffs before first animatic",
                "Rendered MP4 deliverables that devs cannot inspect",
                "Account managers filtering direct creative feedback",
                "Fixed agency retainers locked per quarter",
              ],
              rightTitle: "With Soren Studio",
              rightPoints: [
                "First animatic styleframes inside 72 hours",
                "Source Rive, Lottie, and cubic-bezier tokens included",
                "Async Figma + Loom critique straight with the director",
                "Scoped per-film or two-week sprint engagements",
              ],
              testimonials: [
                {
                  quote:
                    "Our Series B product film lifted demo-request conversions cleanly in its first month without paid boost.",
                  author: "Maya Lin",
                  role: "VP Brand, Fieldnote",
                  metricBadge: "+38% hero completion",
                },
              ],
            },
          },
          {
            id: "ed-cta",
            type: "CtaBand",
            props: {
              eyebrow: "Q1 Booking",
              heading: "Two sprint slots open for February production",
              subheading: "Share your product launch date and storyboard scope.",
              primaryLabel: "Book Intro Call",
              primaryPath: "/contact",
              secondaryLabel: "Inspect Reel Index",
              secondaryPath: "/work",
              variant: "accent",
            },
          },
          {
            id: "ed-footer",
            type: "Footer",
            props: {
              brandName: "Soren Studio",
              tagline: "Motion direction and kinetic interfaces for product teams.",
              columns: [
                {
                  title: "Practice",
                  links: [
                    { label: "Selected Work", path: "/" },
                    { label: "Reel Index", path: "/work" },
                  ],
                },
                {
                  title: "Studio",
                  links: [{ label: "Book Studio", path: "/contact" }],
                },
              ],
            },
          },
        ],
      },
    },
    {
      id: "page-reel-index",
      path: "/work",
      title: "Reel Index",
      surfaceType: "editorial",
      root: {
        id: "root-reel-index",
        type: "Stack",
        props: {},
        children: [
          {
            id: "ed-index-metrics",
            type: "MetricStrip",
            props: { title: "Studio Production Ledger", subtitle: "Completed films and runtime packs" },
            datasetKey: "metrics",
          },
          {
            id: "ed-index-table",
            type: "DataTableCrud",
            props: {
              title: "Selected Films & Commissions",
              subtitle: "Filter past productions or log a new commission brief.",
              entityLabel: "Commission",
              allowCreate: true,
              searchPlaceholder: "Filter client or medium...",
            },
            datasetKey: "records",
          },
          {
            id: "ed-index-footer",
            type: "Footer",
            props: {
              brandName: "Soren Studio",
              tagline: "Motion direction and kinetic interfaces.",
              columns: [{ title: "Practice", links: [{ label: "Selected Work", path: "/" }] }],
            },
          },
        ],
      },
    },
    {
      id: "page-ed-contact",
      path: "/contact",
      title: "Book Studio",
      surfaceType: "editorial",
      root: {
        id: "root-ed-contact",
        type: "Stack",
        props: {},
        children: [
          {
            id: "ed-contact-form",
            type: "ContactForm",
            props: {
              heading: "Commission a film or motion system",
              subheading: "Direct response within one business day.",
              submitLabel: "Send Project Brief",
              companySizes: ["Seed / Early", "Series A-B", "Enterprise Brand"],
            },
          },
          {
            id: "ed-contact-footer",
            type: "Footer",
            props: {
              brandName: "Soren Studio",
              tagline: "Motion direction and kinetic interfaces.",
              columns: [{ title: "Practice", links: [{ label: "Selected Work", path: "/" }] }],
            },
          },
        ],
      },
    },
  ],
  datasets: {
    demoDisclaimer: "Sample studio reel archive — edits persist inside this browser tab.",
    metrics: [
      { id: "em1", label: "Films Shipped", value: "38", delta: "+6 YoY", series: [18, 22, 27, 31, 34, 38] },
      { id: "em2", label: "Avg Turnaround", value: "14 days", delta: "2-wk sprint", series: [21, 18, 17, 16, 15, 14] },
      { id: "em3", label: "Runtime Exports", value: "120Hz", delta: "Rive/CSS", series: [60, 60, 90, 90, 120, 120] },
      { id: "em4", label: "Repeat Teams", value: "84%", delta: "Series A-C", series: [68, 72, 75, 79, 82, 84] },
    ],
    records: [
      {
        id: "reel-1",
        name: "Fieldnote 2.0 Launch Film",
        category: "3D + UI Film",
        owner: "Soren Holm",
        date: "2026-11-12",
        amount: "01:42 · 4K",
        status: "Shipped",
        stage: "done",
        notes: "60fps typographic cut + custom foley stem",
      },
      {
        id: "reel-2",
        name: "Kestrel Hardware Reveal",
        category: "Product Motion",
        owner: "Ida Lindqvist",
        date: "2026-11-28",
        amount: "00:58 · Rive",
        status: "Mastering",
        stage: "review",
        notes: "Anodized aluminum lighting pass finalized",
      },
      {
        id: "reel-3",
        name: "Solstice Keynote Titles",
        category: "Title System",
        owner: "Marek Novak",
        date: "2026-12-03",
        amount: "24 Templates",
        status: "In Motion",
        stage: "in-progress",
        notes: "Variable Fraunces weight interpolation kit",
      },
    ],
    products: [],
    docsSections: [],
    scheduleSlots: [],
  },
  summary: "Loaded Soren Studio Editorial Portfolio fixture.",
};

export function pickDomainFixtureForPrompt(prompt: string): SiteSpecV2 {
  const lower = prompt.toLowerCase();
  if (/\b(?:portfolio|motion|design|studio|architects?|film|agency|creative|artists?)\b/.test(lower)) {
    return EDITORIAL_PORTFOLIO_FIXTURE;
  }
  if (/(care|caregiver|schedule|visit|clinic|patient|shift|calendar|booking|nurse|elder|plumb|dispatch|field)/.test(lower)) {
    return HOMECARE_SCHEDULER_FIXTURE;
  }
  if (/(treasury|cash sweep|idle cash|multi-currency sweep|wallet|crypto|stablecoin|ledger api)/.test(lower)) {
    return FINTECH_TREASURY_FIXTURE;
  }
  if (/(fintech|bank|payment|spend|expense|corporate card|employee card|receipt matching|reimbursement|ramp|accounting|payroll)/.test(lower)) {
    return SPEND_MANAGEMENT_FIXTURE;
  }
  if (/(sdk|developer|\bapi\b|terminal)/.test(lower)) {
    return SAAS_PLATFORM_FIXTURE;
  }
  if (/(shop|store|commerce|catalog|ceramic|pottery|shoe|lamp|apparel|product|cart|toy|kids)/.test(lower)) {
    return COMMERCE_STORE_FIXTURE;
  }
  return SAAS_PLATFORM_FIXTURE;
}

/** Deeply rewrites any fixture brand tokens to match the planned/prompt brand so fallbacks never leak template names. */
export function localizeFixtureToBrand(
  fixture: SiteSpecV2,
  targetBrand: string,
  targetTagline?: string
): SiteSpecV2 {
  const sourceBrand = fixture.brandName;
  const sourceSlug = sourceBrand.toLowerCase().replace(/[^a-z0-9]/g, "");
  const targetSlug = targetBrand.toLowerCase().replace(/[^a-z0-9]/g, "") || "app";
  const regex = new RegExp(sourceBrand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");

  const rewriteValue = (val: unknown): unknown => {
    if (typeof val === "string") {
      return val
        .replace(regex, targetBrand)
        .replace(new RegExp(`@${sourceSlug}`, "gi"), `@${targetSlug}`);
    }
    if (Array.isArray(val)) return val.map(rewriteValue);
    if (val && typeof val === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        out[k] = rewriteValue(v);
      }
      return out;
    }
    return val;
  };

  const cloned = rewriteValue(structuredClone(fixture)) as SiteSpecV2;
  cloned.brandName = targetBrand;
  if (targetTagline) {
    cloned.tagline = targetTagline;
  }
  cloned.summary = `Generated ${targetBrand} (${cloned.surfaceMode})`;
  return cloned;
}

export const ALL_FIXTURES: SiteSpecV2[] = [
  SAAS_PLATFORM_FIXTURE,
  HOMECARE_SCHEDULER_FIXTURE,
  FINTECH_TREASURY_FIXTURE,
  SPEND_MANAGEMENT_FIXTURE,
  COMMERCE_STORE_FIXTURE,
  EDITORIAL_PORTFOLIO_FIXTURE,
];
