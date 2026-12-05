import type { TiptapMark, TiptapNode } from './types';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(value: unknown, image = false): string {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  if (url.startsWith('/') && !url.startsWith('//')) return escapeHtml(url);
  if (/^https?:\/\//i.test(url)) return escapeHtml(url);
  if (!image && /^mailto:/i.test(url)) return escapeHtml(url);
  return '';
}

function renderMarks(text: string, marks: TiptapMark[] = []): string {
  return marks.reduce((output, mark) => {
    if (mark.type === 'bold') return `<strong>${output}</strong>`;
    if (mark.type === 'italic') return `<em>${output}</em>`;
    if (mark.type === 'strike') return `<s>${output}</s>`;
    if (mark.type === 'code') return `<code>${output}</code>`;
    if (mark.type === 'link') {
      const href = safeUrl(mark.attrs?.href);
      if (!href) return output;
      return `<a href="${href}" rel="noopener noreferrer">${output}</a>`;
    }
    return output;
  }, text);
}

function children(node: TiptapNode): string {
  return (node.content ?? []).map(renderNode).join('');
}

function rawText(node: TiptapNode): string {
  if (node.text) return node.text;
  return (node.content ?? []).map(rawText).join('');
}

export function renderTiptap(node: TiptapNode | null | undefined): string {
  if (!node) return '';
  return renderNode(node);
}

function renderNode(node: TiptapNode): string {
  if (node.type === 'text') {
    return renderMarks(escapeHtml(node.text ?? ''), node.marks);
  }

  switch (node.type) {
    case 'doc':
      return children(node);
    case 'paragraph':
      return node.content?.length ? `<p>${children(node)}</p>` : '<p></p>';
    case 'heading': {
      const requested = Number(node.attrs?.level ?? 2);
      const level = Math.min(4, Math.max(2, requested));
      return `<h${level}>${children(node)}</h${level}>`;
    }
    case 'bulletList':
      return `<ul>${children(node)}</ul>`;
    case 'orderedList':
      return `<ol>${children(node)}</ol>`;
    case 'listItem':
      return `<li>${children(node)}</li>`;
    case 'blockquote':
      return `<blockquote>${children(node)}</blockquote>`;
    case 'codeBlock':
      return `<pre><code>${escapeHtml(rawText(node))}</code></pre>`;
    case 'horizontalRule':
      return '<hr>';
    case 'hardBreak':
      return '<br>';
    case 'image': {
      const src = safeUrl(node.attrs?.src, true);
      if (!src) return '';
      const alt = escapeHtml(String(node.attrs?.alt ?? ''));
      const title = node.attrs?.title ? ` title="${escapeHtml(String(node.attrs.title))}"` : '';
      return `<img src="${src}" alt="${alt}"${title} loading="lazy" decoding="async">`;
    }
    case 'table':
      return `<div class="table-scroll" role="region" aria-label="Table" tabindex="0"><table>${children(node)}</table></div>`;
    case 'tableRow':
      return `<tr>${children(node)}</tr>`;
    case 'tableHeader':
      return `<th scope="col">${children(node)}</th>`;
    case 'tableCell':
      return `<td>${children(node)}</td>`;
    default:
      return children(node);
  }
}
