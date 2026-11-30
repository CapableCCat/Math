import type { ReactNode } from 'react';
import clsx from 'clsx';

const ICONS: Record<string, ReactNode> = {
  home: (
    <>
      <path d="M3.5 10.3 12 3.6l8.5 6.7V20a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z" />
      <path d="M9.6 21v-6.2h4.8V21" />
    </>
  ),
  tree: (
    <>
      <path d="M12 3.5v6" />
      <path d="M12 9.5 6 15v5.5" />
      <path d="M12 9.5 18 15v5.5" />
      <circle cx="12" cy="7" r="1.9" />
      <circle cx="6" cy="18.6" r="1.9" />
      <circle cx="18" cy="18.6" r="1.9" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.2" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  repeat: (
    <>
      <path d="M4 9.5A6.5 6.5 0 0 1 18.2 6.6" />
      <path d="M20 5.6v4.4h-4.4" />
      <path d="M20 14.5A6.5 6.5 0 0 1 5.8 17.4" />
      <path d="M4 18.4V14h4.4" />
    </>
  ),
  alert: (
    <>
      <path d="M10.3 4.3 2.6 17.4a1.6 1.6 0 0 0 1.4 2.4h16a1.6 1.6 0 0 0 1.4-2.4L13.7 4.3a1.6 1.6 0 0 0-2.8 0z" />
      <path d="M12 9.5v4.2" />
      <circle cx="12" cy="16.6" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8 16.5v-5" />
      <path d="M13 16.5V7" />
      <path d="M18 16.5v-7.5" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 13.4a7.6 7.6 0 0 0 0-2.8l2-1.4-2-3.4-2.4.9a7.6 7.6 0 0 0-2.4-1.4L14.2 2.8h-4L9.8 5.3A7.6 7.6 0 0 0 7.4 6.7l-2.4-.9-2 3.4 2 1.4a7.6 7.6 0 0 0 0 2.8l-2 1.4 2 3.4 2.4-.9a7.6 7.6 0 0 0 2.4 1.4l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 2.4-1.4l2.4.9 2-3.4z" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.4" />
      <path d="m15.6 15.6 4.4 4.4" />
    </>
  ),
  back: <path d="M15 4.5 7.5 12l7.5 7.5" />,
  forward: <path d="M9 4.5 16.5 12 9 19.5" />,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  close: (
    <>
      <path d="m5.5 5.5 13 13" />
      <path d="m18.5 5.5-13 13" />
    </>
  ),
  play: <path d="M7 4.6 19 12 7 19.4z" />,
  flag: (
    <>
      <path d="M5.5 21V3.6" />
      <path d="M5.5 4.4c4-2 7.5 1.6 12 0v8.4c-4.5 1.6-8-2-12 0" />
    </>
  ),
  book: (
    <>
      <path d="M4 4.6h6.2a3 3 0 0 1 3 3V21a2.4 2.4 0 0 0-2.4-2.4H4z" />
      <path d="M20 4.6h-6.2a3 3 0 0 0-3 3V21a2.4 2.4 0 0 1 2.4-2.4H20z" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  chevron: <path d="m6 9.5 6 6 6-6" />,
  right: <path d="m9.5 6 6 6-6 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 7.4V12l3.2 2" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 8.6 4.6L12 12.2 3.4 7.6z" />
      <path d="m3.4 12.4 8.6 4.6 8.6-4.6" />
      <path d="m3.4 16.9 8.6 4.6 8.6-4.6" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.4l-1.9-5.6L4.5 10.9 10.1 9z" />
      <path d="M18.6 16.4 19.4 19l2.6.8-2.6.8-.8 2.6" />
    </>
  ),
  edit: (
    <>
      <path d="M16.4 3.9a2.1 2.1 0 0 1 3 3L8 18.3l-4 1 1-4z" />
      <path d="m14.4 5.9 3 3" />
    </>
  ),
  trash: (
    <>
      <path d="M4 6.6h16" />
      <path d="M9.4 6.6V4.2h5.2v2.4" />
      <path d="M6.4 6.6 7.3 20a1 1 0 0 0 1 .9h7.4a1 1 0 0 0 1-.9l.9-13.4" />
    </>
  ),
  download: (
    <>
      <path d="M12 3.5v11" />
      <path d="m7.6 10.4 4.4 4.4 4.4-4.4" />
      <path d="M4.5 19.8h15" />
    </>
  ),
  upload: (
    <>
      <path d="M12 15V4" />
      <path d="m7.6 8.4 4.4-4.4 4.4 4.4" />
      <path d="M4.5 19.8h15" />
    </>
  ),
  filter: (
    <>
      <path d="M3.6 5.4h16.8l-6.6 7.6V20l-3.6-2.2v-4.8z" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  bulb: (
    <>
      <path d="M9.4 17.4a5.6 5.6 0 1 1 5.2 0v1.4a1.6 1.6 0 0 1-1.6 1.6h-2a1.6 1.6 0 0 1-1.6-1.6z" />
      <path d="M10 9.6h4" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.1" />
      <path d="M12 2.6v2.1M12 19.3v2.1M2.6 12h2.1M19.3 12h2.1M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5" />
    </>
  ),
  moon: (
    <>
      <path d="M20.4 14.6A8.4 8.4 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11z" />
    </>
  ),
  contrast: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 3.6v16.8" />
      <path d="M12 3.6a8.4 8.4 0 0 1 0 16.8z" fill="currentColor" stroke="none" />
    </>
  ),
};

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  fill?: boolean;
}

export function Icon({ name, size = 18, className, strokeWidth = 1.6, fill = false }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={clsx('shrink-0', className)}
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}
