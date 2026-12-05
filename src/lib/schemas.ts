export type FieldType = 'text' | 'textarea' | 'url' | 'select' | 'checkbox' | 'media' | 'media-many' | 'lines' | 'date';

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
}

export interface EntryType {
  key: string;
  label: string;
  singular: string;
  description: string;
  fields: Field[];
  hasBody: boolean;
  bodyLabel: string;
  fixed?: boolean;
}

const collectionOptions = [
  { value: 'reverse', label: 'Reverse engineering' },
  { value: 'case', label: 'Case studies' },
  { value: 'essay', label: 'Essays' }
];

const productCategories = [
  { value: 'app', label: 'App' },
  { value: 'saas', label: 'SaaS' },
  { value: 'agent', label: 'AI agent' },
  { value: 'web', label: 'Web application' },
  { value: 'project', label: 'Project' },
  { value: 'store', label: 'Store listing' }
];

export const entryTypes: Record<string, EntryType> = {
  page: {
    key: 'page',
    label: 'Pages',
    singular: 'Page',
    description: 'The six public pages. Edit their mastheads and main prose here.',
    fixed: true,
    hasBody: true,
    bodyLabel: 'Main prose',
    fields: [
      { name: 'eyebrow', label: 'Eyebrow', type: 'text' },
      { name: 'deck', label: 'Deck', type: 'textarea', help: 'The short line under the page title.' },
      { name: 'note', label: 'Supporting note', type: 'textarea' },
      { name: 'meta', label: 'Metadata labels', type: 'lines', help: 'One short label per line.' },
      { name: 'portrait', label: 'Portrait image', type: 'media', help: 'Used on Home when supplied.' }
    ]
  },
  product: {
    key: 'product',
    label: 'Products',
    singular: 'Product',
    description: 'Software products, SaaS, apps, web applications and AI agents.',
    hasBody: true,
    bodyLabel: 'Long description',
    fields: [
      { name: 'summary', label: 'Summary', type: 'textarea', required: true },
      { name: 'category', label: 'Category', type: 'select', options: productCategories },
      { name: 'url', label: 'Product website', type: 'url' },
      { name: 'repoUrl', label: 'Repository', type: 'url' },
      { name: 'storeUrl', label: 'Store or download link', type: 'url' },
      { name: 'logo', label: 'Logo or cover image', type: 'media' },
      { name: 'gallery', label: 'Screenshots', type: 'media-many' },
      { name: 'featured', label: 'Show on Home', type: 'checkbox' }
    ]
  },
  writing: {
    key: 'writing',
    label: 'Writing',
    singular: 'Entry',
    description: 'Research entries: reverse engineering, case studies, essays, field notes and releases.',
    hasBody: true,
    bodyLabel: 'Article body',
    fields: [
      { name: 'collection', label: 'Collection', type: 'select', options: collectionOptions, required: true },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea', required: true },
      { name: 'cover', label: 'Cover image', type: 'media' },
      { name: 'date', label: 'Display date', type: 'date' }
    ]
  },
  experience: {
    key: 'experience',
    label: 'Experience',
    singular: 'Experience entry',
    description: 'The written record of building: what worked, what failed, what changed.',
    hasBody: true,
    bodyLabel: 'The longer account',
    fields: [
      { name: 'organisation', label: 'Organisation or venture', type: 'text' },
      { name: 'period', label: 'Period', type: 'text', help: 'For example: Now, 2024–2026, or a real date range.' },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'built', label: 'What I built', type: 'textarea' },
      { name: 'worked', label: 'What worked', type: 'textarea' },
      { name: 'failed', label: 'What failed', type: 'textarea' },
      { name: 'learned', label: 'What I learned', type: 'textarea' }
    ]
  },
  person: {
    key: 'person',
    label: 'People',
    singular: 'Person',
    description: 'Friends and professional connections.',
    hasBody: false,
    bodyLabel: '',
    fields: [
      { name: 'relationship', label: 'Relationship or role', type: 'text' },
      { name: 'note', label: 'A line about them', type: 'textarea' },
      { name: 'url', label: 'Website or profile', type: 'url' },
      { name: 'photo', label: 'Photograph', type: 'media' }
    ]
  },
  community: {
    key: 'community',
    label: 'Communities',
    singular: 'Community',
    description: 'Groups and communities worth pointing people toward.',
    hasBody: false,
    bodyLabel: '',
    fields: [
      { name: 'note', label: 'What brings the group together', type: 'textarea' },
      { name: 'url', label: 'Community link', type: 'url' },
      { name: 'logo', label: 'Image', type: 'media' }
    ]
  },
  repository: {
    key: 'repository',
    label: 'Repositories',
    singular: 'Repository',
    description: 'Repositories to feature on Open source. GitHub data is fetched separately.',
    hasBody: false,
    bodyLabel: '',
    fields: [
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'url', label: 'Repository URL', type: 'url' },
      { name: 'language', label: 'Language', type: 'text' },
      { name: 'featured', label: 'Feature this repository', type: 'checkbox' }
    ]
  },
  contribution: {
    key: 'contribution',
    label: 'Contributions',
    singular: 'Contribution',
    description: 'Specific contributions to other people’s projects.',
    hasBody: false,
    bodyLabel: '',
    fields: [
      { name: 'note', label: 'What the contribution was', type: 'textarea' },
      { name: 'url', label: 'Pull request, issue or discussion', type: 'url' }
    ]
  }
};

export const entryTypeOrder = ['page', 'product', 'writing', 'experience', 'person', 'community', 'repository', 'contribution'];

export function publicPath(type: string, slug: string): string {
  if (type === 'page') return slug === 'home' ? '/' : `/${slug}`;
  if (type === 'product') return `/products/${slug}`;
  if (type === 'writing') return `/writing/${slug}`;
  if (type === 'experience') return `/experience#${slug}`;
  if (type === 'person' || type === 'community') return `/connect#${slug}`;
  if (type === 'repository' || type === 'contribution') return `/open-source#${slug}`;
  return '/';
}

export function adminPath(type: string, id?: string, action?: 'new'): string {
  if (action === 'new') return `/admin/${type}/new`;
  if (id) return `/admin/${type}/${id}`;
  return `/admin/${type}`;
}
