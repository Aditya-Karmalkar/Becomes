import seedrandom from "seedrandom";
import type { DataRecordV2, DatasetStoreV2, ScheduleSlotV2 } from "@/engine/schemas/siteV2";

const CULTURALLY_VARIED_NAMES = [
  "Marisol Quintanar",
  "Nizam Al-Mansoor",
  "Hana Morikawa",
  "Desmond Okonjo",
  "Bronagh Kelleher",
  "Hannah Takahashi",
  "David Kowalski",
  "Priya Nair",
  "Sora Watanabe",
  "Devon Brooks",
  "Elena Rostova",
  "Samuel Ortiz",
  "Claire Nakamura",
  "Emil Haddad",
  "Tessa Lindqvist",
  "Mateo Silva",
  "Amina Diallo",
  "Lucas Lindholm",
  "Mei-Ling Zhou",
  "Rohan Kulkarni",
  "Nadia Benali",
  "Kieran O'Connor",
];

export interface DomainVocabularyPack {
  entityNoun: string;
  categories: string[];
  statuses: string[];
  unitPrefix?: string;
  unitSuffix?: string;
  metricLabels: string[];
  tasks: string[];
}

export function synthesizeSeededDatasets(
  seed: string,
  vocab: DomainVocabularyPack,
  options?: { includeSchedule?: boolean; includeProducts?: boolean; includeDocs?: boolean }
): DatasetStoreV2 {
  const rng = seedrandom(seed);

  const pick = <T,>(arr: T[], idx: number): T => arr[idx % arr.length];
  const shuffledNames = [...CULTURALLY_VARIED_NAMES].sort(() => rng() - 0.5);

  const stages: DataRecordV2["stage"][] = ["backlog", "in-progress", "review", "done"];
  const recordCount = 6;
  const records: DataRecordV2[] = [];
  let totalAmount = 0;

  for (let i = 0; i < recordCount; i++) {
    const owner = pick(shuffledNames, i);
    const category = pick(vocab.categories, i);
    const status = pick(vocab.statuses, i);
    const baseNum = Math.round(180 + rng() * 1450);
    totalAmount += baseNum;
    const amount = vocab.unitPrefix
      ? `${vocab.unitPrefix}${baseNum.toLocaleString()}`
      : `${baseNum} ${vocab.unitSuffix ?? "units"}`;

    const dayOffset = i % 3;
    const day = 5 - dayOffset;
    records.push({
      id: `rec-${i + 1}`,
      name: `${vocab.entityNoun} #${410 + i * 7} · ${category}`,
      category,
      owner,
      date: `2026-12-${String(day).padStart(2, "0")}`,
      amount,
      status,
      stage: stages[i % stages.length],
      notes: `${pick(vocab.tasks, i)} assigned to ${owner}`,
    });
  }

  const metrics = [
    {
      id: "met-1",
      label: vocab.metricLabels[0] ?? `Active ${vocab.entityNoun}`,
      value: String(records.length),
      delta: "+12%",
      series: [4, 5, 4, 6, 5, records.length],
    },
    {
      id: "met-2",
      label: vocab.metricLabels[1] ?? "Reconciled Total",
      value: vocab.unitPrefix ? `${vocab.unitPrefix}${totalAmount.toLocaleString()}` : `${totalAmount}`,
      delta: "+8.4%",
      series: [
        Math.round(totalAmount * 0.72),
        Math.round(totalAmount * 0.78),
        Math.round(totalAmount * 0.85),
        Math.round(totalAmount * 0.91),
        Math.round(totalAmount * 0.96),
        totalAmount,
      ],
    },
    {
      id: "met-3",
      label: vocab.metricLabels[2] ?? "On-Time SLA",
      value: `${(96 + rng() * 3.4).toFixed(1)}%`,
      delta: "+1.2%",
      series: [94.1, 95.3, 96.0, 96.8, 97.4, 98.2],
    },
    {
      id: "met-4",
      label: vocab.metricLabels[3] ?? "Completed",
      value: String(records.filter((r) => r.stage === "done").length),
      delta: "Synced",
      series: [1, 1, 2, 2, 3, records.filter((r) => r.stage === "done").length],
    },
  ];

  const times = ["08:30 AM", "10:00 AM", "11:30 AM", "01:15 PM", "02:45 PM", "04:00 PM"];
  const slotStatuses: ScheduleSlotV2["status"][] = ["completed", "active", "scheduled", "attention"];
  const scheduleSlots: ScheduleSlotV2[] = options?.includeSchedule
    ? times.map((time, idx) => ({
        id: `slot-${idx + 1}`,
        time,
        assignee: pick(shuffledNames, idx),
        client: pick(shuffledNames, idx + 8),
        task: pick(vocab.tasks, idx),
        status: slotStatuses[idx % slotStatuses.length],
        notes: `Seeded dispatch window #${idx + 1}`,
      }))
    : [];

  return {
    demoDisclaimer: "Sample workspace content — interactive edits remain isolated in your browser tab.",
    records,
    metrics,
    products: [],
    docsSections: [],
    scheduleSlots,
  };
}
