"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * An event's banner image. The image lives on the HERS website; only its
 * address is saved. If the link breaks, the banner quietly disappears
 * (or shows `fallback`) rather than a broken-image icon.
 */
export function EventBanner({
  url,
  alt = "",
  className,
  fallback = null,
}: {
  url?: string;
  alt?: string;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [url]);
  if (!url || failed) return <>{fallback}</>;
  return (
    // A plain <img>: the address can be any site, so next/image's allow-list doesn't fit.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn("w-full object-cover", className)}
    />
  );
}
