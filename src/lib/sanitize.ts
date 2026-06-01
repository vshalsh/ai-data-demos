import sanitizeHtml from 'sanitize-html';

// Safe inline-SVG subset so articles can embed hand-authored charts/diagrams.
const SVG_TAGS = [
  'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon',
  'text', 'tspan', 'defs', 'linearGradient', 'radialGradient', 'stop', 'marker', 'title',
];
const SVG_ATTRS = [
  'viewBox', 'xmlns', 'width', 'height', 'fill', 'fill-opacity', 'stroke', 'stroke-width',
  'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'd', 'x', 'y', 'x1', 'y1', 'x2', 'y2',
  'cx', 'cy', 'r', 'rx', 'ry', 'points', 'transform', 'class', 'offset', 'stop-color', 'stop-opacity',
  'text-anchor', 'font-size', 'font-weight', 'font-family', 'dominant-baseline', 'opacity',
  'gradientUnits', 'gradientTransform', 'id', 'dx', 'dy', 'marker-end', 'marker-start',
];

// Sanitize rich-text/article HTML (Tiptap output or hand-authored) before storing/rendering.
export function sanitizeRichText(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4', 'p', 'a', 'ul', 'ol', 'li', 'blockquote',
      'b', 'strong', 'i', 'em', 'u', 's', 'code', 'pre', 'br', 'hr', 'img',
      'span', 'div', 'figure', 'figcaption',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'caption',
      ...SVG_TAGS,
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height'],
      span: ['class'],
      div: ['class'],
      code: ['class'],
      pre: ['class'],
      th: ['colspan', 'rowspan', 'scope'],
      td: ['colspan', 'rowspan'],
      table: ['class'],
      '*': [],
      ...Object.fromEntries(SVG_TAGS.map((t) => [t, SVG_ATTRS])),
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    // Never allow scripting / foreign content even if it slips into SVG.
    disallowedTagsMode: 'discard',
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, rel: 'noopener noreferrer', target: attribs.target || '_blank' },
      }),
    },
  });
}

export function estimateReadingMinutes(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
