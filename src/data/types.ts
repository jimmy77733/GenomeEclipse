export interface Localized {
  en: string;
  'zh-TW': string;
}

export interface Evidence {
  url: string;
  title: string;
  publisher: string;
  date: string;
  accessed: string;
  type: string;
  tier: string;
  direction: string;
  agent?: string;
  summary: Localized;
}

export interface HistoryEntry {
  date: string;
  from: number | null;
  to: number | null;
  proposal?: string | null;
  approvedBy?: string | null;
  approvedAt?: string | null;
  approved_by?: string | null;
  approved_at?: string | null;
  action?: string | null;
}

export interface StatusNode {
  description?: Localized;
  descriptionStatus?: string;
  level: number | null;
  confidence?: string | null;
  rationale?: Localized;
  evidence?: Evidence[];
  history?: HistoryEntry[];
  disputes?: unknown[];
  weight?: number;
  weightEstimated?: boolean;
  weightSource?: unknown;
  lastReviewed?: string | null;
}

export interface IndustryFile {
  industry: string;
  name: Localized;
  license: string;
  updated: string;
  nodes: Record<string, StatusNode>;
}

export interface LeafView {
  id: string;
  name: Localized;
  industryId: string;
  midId: string;
  industryName: Localized;
  midName: Localized;
  level: number | null;
  weight: number;
  description: Localized;
  rationale: Localized;
  evidence: Evidence[];
  history: HistoryEntry[];
  lastReviewed: string | null;
}

export interface MidGroup {
  id: string;
  name: Localized;
  shortName?: Localized;
  leaves: LeafView[];
}

export interface IndustryGroup {
  id: string;
  name: Localized;
  shortName?: Localized;
  updated: string;
  mids: MidGroup[];
}

export interface Dataset {
  updated: string;
  leaves: LeafView[];
  industries: IndustryGroup[];
}

export interface TaxonomyLeaf {
  id: string;
  name: Localized;
}

export interface TaxonomyMid {
  id: string;
  name: Localized;
  shortEn?: string;
  shortZh?: string;
  children: TaxonomyLeaf[];
}

export interface TaxonomyIndustry {
  id: string;
  name: Localized;
  shortEn?: string;
  shortZh?: string;
  children: TaxonomyMid[];
}

export interface TaxonomyFile {
  version: string;
  industries: TaxonomyIndustry[];
}
