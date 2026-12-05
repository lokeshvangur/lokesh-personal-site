export interface Collection {
  slug: string;
  key: string;
  title: string;
  description: string;
}

export const collections: Collection[] = [
  {
    slug: 'reverse-engineering',
    key: 'reverse',
    title: 'Reverse engineering',
    description: 'Screens, states and assumptions, taken apart at the surface and put back together as a model.'
  },
  {
    slug: 'case-studies',
    key: 'case',
    title: 'Case studies',
    description: 'One product or one decision, followed from context through constraint to outcome.'
  },
  {
    slug: 'essays',
    key: 'essay',
    title: 'Essays',
    description: 'Longer notes on craft, tools, and the habit of looking closely at ordinary software.'
  }
];

export function collectionBySlug(slug: string | undefined): Collection | undefined {
  return collections.find((collection) => collection.slug === slug);
}

export function collectionByKey(key: string): Collection | undefined {
  return collections.find((collection) => collection.key === key);
}
