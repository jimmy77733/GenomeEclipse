import type { Dataset, IndustryFile, LeafView, StatusNode, TaxonomyFile } from './types';
import { weightOrOne } from './metrics';

const EMPTY: { en: string; 'zh-TW': string } = { en: '', 'zh-TW': '' };

function asNode(value: StatusNode | undefined): StatusNode | undefined {
  return value;
}

/** Calendar date (YYYY-MM-DD) of an ISO timestamp in Asia/Taipei, or '' if invalid. */
function taipeiDate(iso: string | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Official ratings fetched dynamically from data/industries and taxonomy.json. Never bundles JSON into JS. */
export async function loadDataset(): Promise<Dataset> {
  const taxRes = await fetch('./taxonomy.json');
  if (!taxRes.ok) {
    throw new Error(`Failed to load taxonomy.json: ${taxRes.status}`);
  }
  const taxonomy = (await taxRes.json()) as TaxonomyFile;

  // Daily data pushes refresh data/index.json `generatedAt` but not the
  // per-industry `updated` fields, so the HUD "Updated" date reads from here.
  const indexRes = await fetch('./data/index.json').catch(() => null);
  const index = indexRes?.ok ? ((await indexRes.json()) as { generatedAt?: string }) : null;

  const industryFiles = await Promise.all(
    taxonomy.industries.map(async (industry) => {
      try {
        const res = await fetch(`./data/industries/${industry.id}.json`);
        if (!res.ok) return null;
        return (await res.json()) as IndustryFile;
      } catch {
        return null;
      }
    }),
  );

  const byIndustry = new Map<string, IndustryFile>();
  for (const file of industryFiles) {
    if (file) {
      byIndustry.set(file.industry, file);
    }
  }

  const leaves: LeafView[] = [];
  const industries = taxonomy.industries.map((industry) => {
    const file = byIndustry.get(industry.id);
    const mids = industry.children.map((mid) => {
      const midLeaves = mid.children.map((leaf) => {
        const node = asNode(file?.nodes[leaf.id]);
        const view: LeafView = {
          id: leaf.id,
          name: leaf.name,
          industryId: industry.id,
          midId: mid.id,
          industryName: industry.name,
          midName: mid.name,
          level: node ? node.level : null,
          weight: weightOrOne(node?.weight),
          description: node?.description ?? EMPTY,
          rationale: node?.rationale ?? EMPTY,
          evidence: node?.evidence ?? [],
          history: node?.history ?? [],
          lastReviewed: node?.lastReviewed ?? null,
        };
        leaves.push(view);
        return view;
      });
      const shortName = mid.shortEn && mid.shortZh ? { en: mid.shortEn, 'zh-TW': mid.shortZh } : undefined;
      return { id: mid.id, name: mid.name, shortName, leaves: midLeaves };
    });
    const shortName =
      industry.shortEn && industry.shortZh ? { en: industry.shortEn, 'zh-TW': industry.shortZh } : undefined;
    return {
      id: industry.id,
      name: industry.name,
      shortName,
      updated: file?.updated ?? '',
      mids,
    };
  });

  const industryUpdated = industries.reduce((latest, industry) => {
    return industry.updated > latest ? industry.updated : latest;
  }, '');
  const updated = taipeiDate(index?.generatedAt) || industryUpdated;

  return { updated, leaves, industries };
}

export function findLeaf(dataset: Dataset, id: string): LeafView | undefined {
  return dataset.leaves.find((leaf) => leaf.id === id);
}
