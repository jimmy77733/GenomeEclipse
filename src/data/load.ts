import type { Dataset, IndustryFile, LeafView, StatusNode, TaxonomyFile } from './types';
import { weightOrOne } from './metrics';

const EMPTY: { en: string; 'zh-TW': string } = { en: '', 'zh-TW': '' };

function asNode(value: StatusNode | undefined): StatusNode | undefined {
  return value;
}

/** Official ratings fetched dynamically from data/industries and taxonomy.json. Never bundles JSON into JS. */
export async function loadDataset(): Promise<Dataset> {
  const taxRes = await fetch('./taxonomy.json');
  if (!taxRes.ok) {
    throw new Error(`Failed to load taxonomy.json: ${taxRes.status}`);
  }
  const taxonomy = (await taxRes.json()) as TaxonomyFile;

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

  const updated = industries.reduce((latest, industry) => {
    return industry.updated > latest ? industry.updated : latest;
  }, '');

  return { updated, leaves, industries };
}

export function findLeaf(dataset: Dataset, id: string): LeafView | undefined {
  return dataset.leaves.find((leaf) => leaf.id === id);
}
