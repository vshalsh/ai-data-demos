// Document types offered by the Structured Extraction demo. Shared by the client
// (to render the type selector) and the server (to build the extraction prompt).

export interface ExtractType {
  key: string;
  label: string;
  hint?: string;
  fields: string[]; // single facts to look for (label/value pairs)
  lineItems?: string[]; // columns for any repeating table rows
}

export const EXTRACT_TYPES: ExtractType[] = [
  {
    key: 'invoice',
    label: 'Invoice',
    fields: [
      'Invoice number', 'Invoice date', 'Due date', 'Vendor name', 'Vendor address',
      'Bill-to name', 'PO number', 'Subtotal', 'Tax', 'Total amount', 'Currency', 'Payment terms',
    ],
    lineItems: ['Description', 'Quantity', 'Unit price', 'Amount'],
  },
  {
    key: 'receipt',
    label: 'Receipt',
    fields: ['Merchant name', 'Date', 'Time', 'Subtotal', 'Tax', 'Total', 'Payment method', 'Card last 4'],
    lineItems: ['Item', 'Qty', 'Price'],
  },
  {
    key: 'resume',
    label: 'Résumé / CV',
    fields: [
      'Full name', 'Email', 'Phone', 'Location', 'LinkedIn', 'Headline', 'Years of experience',
      'Top skills', 'Most recent role', 'Most recent company', 'Highest education',
    ],
    lineItems: ['Company', 'Title', 'Start', 'End'],
  },
  {
    key: 'contract',
    label: 'Contract / Agreement',
    fields: [
      'Agreement title', 'Parties', 'Effective date', 'Term / Duration', 'Renewal terms',
      'Governing law', 'Total value', 'Termination notice', 'Confidentiality',
    ],
  },
  {
    key: 'business_card',
    label: 'Business card',
    fields: ['Name', 'Job title', 'Company', 'Email', 'Phone', 'Website', 'Address'],
  },
  {
    key: 'generic',
    label: 'Generic document',
    hint: 'Identify the document and extract its most important key facts as label/value pairs.',
    fields: [],
  },
];

export function getExtractType(key: unknown): ExtractType {
  const k = typeof key === 'string' ? key : '';
  return EXTRACT_TYPES.find((t) => t.key === k) || EXTRACT_TYPES[EXTRACT_TYPES.length - 1];
}
