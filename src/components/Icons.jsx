const baseProps = (size = 16) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.85,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: "false",
});

export const BrandMarkIcon = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <polyline points="8 7 3 12 8 17" />
    <polyline points="16 7 21 12 16 17" />
    <line x1="13.5" y1="5.5" x2="10.5" y2="18.5" />
  </svg>
);

export const PlayIcon = ({ size = 14 }) => (
  <svg {...baseProps(size)} fill="currentColor" stroke="none">
    <path d="M6.5 4.75a1 1 0 0 1 1.52-.85l11.2 7.25a1 1 0 0 1 0 1.7L8.02 20.1a1 1 0 0 1-1.52-.85V4.75z" />
  </svg>
);

export const ResetIcon = ({ size = 14 }) => (
  <svg {...baseProps(size)}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <polyline points="3 3 3 8 8 8" />
  </svg>
);

export const CopyIcon = ({ size = 14 }) => (
  <svg {...baseProps(size)}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const CheckIcon = ({ size = 14 }) => (
  <svg {...baseProps(size)}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export const TrashIcon = ({ size = 14 }) => (
  <svg {...baseProps(size)}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

export const SunIcon = ({ size = 15 }) => (
  <svg {...baseProps(size)}>
    <circle cx="12" cy="12" r="4" />
    <line x1="12" y1="2" x2="12" y2="4.5" />
    <line x1="12" y1="19.5" x2="12" y2="22" />
    <line x1="4.93" y1="4.93" x2="6.7" y2="6.7" />
    <line x1="17.3" y1="17.3" x2="19.07" y2="19.07" />
    <line x1="2" y1="12" x2="4.5" y2="12" />
    <line x1="19.5" y1="12" x2="22" y2="12" />
    <line x1="4.93" y1="19.07" x2="6.7" y2="17.3" />
    <line x1="17.3" y1="6.7" x2="19.07" y2="4.93" />
  </svg>
);

export const MoonIcon = ({ size = 15 }) => (
  <svg {...baseProps(size)}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
  </svg>
);

export const ChevronDownIcon = ({ size = 14 }) => (
  <svg {...baseProps(size)}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export const TerminalIcon = ({ size = 14 }) => (
  <svg {...baseProps(size)}>
    <polyline points="4 17 10 11 4 5" />
    <line x1="12" y1="19" x2="20" y2="19" />
  </svg>
);

export const FileCodeIcon = ({ size = 14 }) => (
  <svg {...baseProps(size)}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <polyline points="10 13 8 15 10 17" />
    <polyline points="14 13 16 15 14 17" />
  </svg>
);

export const AlertCircleIcon = ({ size = 15 }) => (
  <svg {...baseProps(size)}>
    <circle cx="12" cy="12" r="9" />
    <line x1="12" y1="8" x2="12" y2="12.5" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);
