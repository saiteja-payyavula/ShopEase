import type { ReactNode } from "react";

export function StorefrontChrome({
  children,
  footer,
  header,
}: {
  children: ReactNode;
  footer: ReactNode;
  header: ReactNode;
}) {
  return (
    <>
      <div data-storefront-chrome="header">{header}</div>
      <div className="flex-1">{children}</div>
      <div data-storefront-chrome="footer">{footer}</div>
    </>
  );
}
