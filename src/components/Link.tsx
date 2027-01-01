"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

// Every link on the site uses this, not next/link. Next.js loads every link on the screen in
// advance: on a list of papers that is megabytes the visitor never asked for, and in December 2026
// it helped push the free plan's ISR reads over 80%. Here a page is loaded in advance only when a
// finger or the mouse is on its link, so a tap still feels quick.
type Props = Omit<ComponentProps<typeof NextLink>, "href" | "prefetch"> & { href: string };

export default function Link({ href, ...rest }: Props) {
  const router = useRouter();
  const warm = () => {
    if (href.startsWith("/") && !href.startsWith("/admin")) router.prefetch(href);
  };
  return <NextLink {...rest} href={href} prefetch={false} onMouseEnter={warm} onTouchStart={warm} />;
}
