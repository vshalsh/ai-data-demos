// Reusable inline SVG icon components (spec §4). No icon fonts, no markdown icons.
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = (props: IconProps): IconProps => ({
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  ...props,
});

// AI / Brain
export const BrainIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5.8A3 3 0 0 0 7 18a2.5 2.5 0 0 0 5 .5V5a2 2 0 0 0-3-1Z" />
    <path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5.8A3 3 0 0 1 17 18a2.5 2.5 0 0 1-5 .5V5a2 2 0 0 1 3-1Z" />
  </svg>
);

// Data Pipeline
export const PipelineIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <rect x="3" y="4" width="6" height="5" rx="1.2" />
    <rect x="15" y="4" width="6" height="5" rx="1.2" />
    <rect x="9" y="15" width="6" height="5" rx="1.2" />
    <path d="M6 9v3a2 2 0 0 0 2 2h1M18 9v3a2 2 0 0 1-2 2h-1" />
  </svg>
);

// Cloud
export const CloudIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.3A3.5 3.5 0 0 1 18 18Z" />
  </svg>
);

// Dashboard
export const DashboardIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <rect x="3" y="3" width="7" height="9" rx="1.2" />
    <rect x="14" y="3" width="7" height="5" rx="1.2" />
    <rect x="14" y="12" width="7" height="9" rx="1.2" />
    <rect x="3" y="16" width="7" height="5" rx="1.2" />
  </svg>
);

// Automation
export const AutomationIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
  </svg>
);

// Shield / Secure Access
export const ShieldIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 3 5 6v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

// Blog / Article
export const ArticleIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M8 8h8M8 12h8M8 16h5" />
  </svg>
);

// Dictionary / reference (open book) — distinct from the document/article icon
export const DictionaryIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 6c-1.6-1-3.7-1.5-5.8-1.5-1 0-2 .1-2.7.4v13c.7-.3 1.7-.4 2.7-.4 2.1 0 4.2.5 5.8 1.5" />
    <path d="M12 6c1.6-1 3.7-1.5 5.8-1.5 1 0 2 .1 2.7.4v13c-.7-.3-1.7-.4-2.7-.4-2.1 0-4.2.5-5.8 1.5" />
    <path d="M12 6v13" />
  </svg>
);

// Demo / Live App
export const DemoIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <rect x="3" y="4" width="18" height="13" rx="2" />
    <path d="M3 9h18M8 21h8M12 17v4" />
    <path d="m10.5 12 2.5-1.5L10.5 9Z" fill="currentColor" />
  </svg>
);

// Contact / Message
export const MessageIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8l-4 3V6a1 1 0 0 1 1-1Z" />
    <path d="m5 7 7 5 7-5" />
  </svg>
);

// Strategy / Roadmap
export const StrategyIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 18 9 6l3 7 3-4 5 9" />
    <circle cx="9" cy="6" r="1.4" fill="currentColor" />
    <circle cx="15" cy="9" r="1.4" fill="currentColor" />
  </svg>
);

// --- Utility icons ---
export const MenuIcon = (props: IconProps) => (
  <svg {...base(props)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const CloseIcon = (props: IconProps) => (
  <svg {...base(props)}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const ArrowRightIcon = (props: IconProps) => (
  <svg {...base(props)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const CheckIcon = (props: IconProps) => (
  <svg {...base(props)}><path d="m5 12 5 5 9-11" /></svg>
);
export const ExternalIcon = (props: IconProps) => (
  <svg {...base(props)}><path d="M14 5h5v5M19 5l-8 8M11 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" /></svg>
);
export const SearchIcon = (props: IconProps) => (
  <svg {...base(props)}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const UploadIcon = (props: IconProps) => (
  <svg {...base(props)}><path d="M12 16V4m0 0L8 8m4-4 4 4M5 20h14" /></svg>
);
export const TrashIcon = (props: IconProps) => (
  <svg {...base(props)}><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" /></svg>
);
export const LogoutIcon = (props: IconProps) => (
  <svg {...base(props)}><path d="M15 4h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3M10 12h9M16 8l3 4-3 4" /></svg>
);
export const PlusIcon = (props: IconProps) => (
  <svg {...base(props)}><path d="M12 5v14M5 12h14" /></svg>
);
export const LockIcon = (props: IconProps) => (
  <svg {...base(props)}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
);

// --- Brand / social icons (filled paths) ---
export const LinkedInIcon = (props: IconProps) => (
  <svg {...base({ ...props, fill: 'currentColor', stroke: 'none' })} viewBox="0 0 24 24">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.4 8.65 22 10.6 22 14.1V21h-4v-6.1c0-1.45-.03-3.3-2-3.3-2 0-2.3 1.57-2.3 3.2V21H9z" />
  </svg>
);
export const GitHubIcon = (props: IconProps) => (
  <svg {...base({ ...props, fill: 'currentColor', stroke: 'none' })} viewBox="0 0 24 24">
    <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
  </svg>
);
export const MediumIcon = (props: IconProps) => (
  <svg {...base({ ...props, fill: 'currentColor', stroke: 'none' })} viewBox="0 0 24 24">
    <path d="M2.5 6.5c0-.2-.07-.38-.22-.5L1 4.6V4.4h4.3l3.32 7.3 2.92-7.3H16v.2l-1.1 1.06a.32.32 0 0 0-.12.3v8.08a.32.32 0 0 0 .12.3l1.07 1.06v.2h-5.4v-.2l1.11-1.08c.11-.11.11-.14.11-.31V7.1l-3.08 7.84h-.42L4.7 7.1v5.26c-.03.23.05.46.21.62l1.44 1.75v.2H2.27v-.2l1.44-1.75a.74.74 0 0 0 .2-.62z" />
  </svg>
);

// Vision / multimodal — a camera lens with an aperture (perception)
export const VisionIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <rect x="3" y="6" width="18" height="13" rx="2.5" />
    <path d="M8 6 9.2 3.6a1 1 0 0 1 .9-.6h3.8a1 1 0 0 1 .9.6L16 6" />
    <circle cx="12" cy="12.5" r="3.4" />
    <path d="M12 9.1v6.8M9.05 10.8l5.9 3.4M9.05 14.2l5.9-3.4" strokeWidth="1.1" />
  </svg>
);

// Icon registry: maps a string key (stored in DB) to a component.
import type { ComponentType } from 'react';
export const ICONS: Record<string, ComponentType<IconProps>> = {
  brain: BrainIcon,
  vision: VisionIcon,
  pipeline: PipelineIcon,
  cloud: CloudIcon,
  dashboard: DashboardIcon,
  automation: AutomationIcon,
  shield: ShieldIcon,
  article: ArticleIcon,
  dictionary: DictionaryIcon,
  demo: DemoIcon,
  message: MessageIcon,
  strategy: StrategyIcon,
};

export function Icon({ name, ...props }: { name: string } & IconProps) {
  const Cmp = ICONS[name] || StrategyIcon;
  return <Cmp {...props} />;
}
