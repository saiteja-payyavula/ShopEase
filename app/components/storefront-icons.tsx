import type { ReactNode, SVGProps } from "react";

type IconName =
  | "search"
  | "user"
  | "heart"
  | "shopping-bag"
  | "menu"
  | "chevron-down"
  | "truck"
  | "headset"
  | "arrow-right"
  | "mail"
  | "phone";

const paths: Record<IconName, ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21a7 7 0 0 1 14 0" />
    </>
  ),
  heart: (
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
  ),
  "shopping-bag": (
    <>
      <path d="M5 8h14l1 13H4L5 8Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </>
  ),
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  truck: (
    <>
      <path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z" />
      <circle cx="7.5" cy="18.5" r="1.5" />
      <circle cx="17.5" cy="18.5" r="1.5" />
    </>
  ),
  headset: (
    <>
      <path d="M3 13v-1a9 9 0 0 1 18 0v1" />
      <path d="M5 13h3v7H6a3 3 0 0 1-3-3v-1a3 3 0 0 1 2-3Zm14 0h-3v7h2a3 3 0 0 0 3-3v-1a3 3 0 0 0-2-3Z" />
    </>
  ),
  "arrow-right": (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  phone: (
    <path d="M7 3h10v18H7zM10 6h4m-3 12h2" />
  ),
};

type StorefrontIconProps = SVGProps<SVGSVGElement> & {
  name: IconName;
};

export function StorefrontIcon({
  name,
  ...props
}: StorefrontIconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
