import type { ReactNode } from "react";
import Link from "next/link";
import { withProtectedEmail } from "@/components/ProtectedEmail";

// Inline internal link syntax inside content strings: [anchor text](/site/path/)
const INLINE_LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

/** Render copy with [text](/internal/path/) turned into <Link>; other text keeps the protected-email handling. */
export function withInlineLinks(text: string): ReactNode {
  if (!text.includes("](/")) return withProtectedEmail(text);
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE_LINK)) {
    const start = m.index ?? 0;
    if (start > last) nodes.push(withProtectedEmail(text.slice(last, start)));
    nodes.push(
      <Link key={`link-${start}`} href={m[2]}>
        {m[1]}
      </Link>,
    );
    last = start + m[0].length;
  }
  if (last < text.length) nodes.push(withProtectedEmail(text.slice(last)));
  return nodes;
}
