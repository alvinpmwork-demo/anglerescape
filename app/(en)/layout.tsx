import type { Metadata } from "next";
import { Clarity } from "@/components/Clarity";
import { Analytics } from "@/components/Analytics";
import "../globals.css";
import { SeasonHead } from "@/components/SeasonHead";
import { JsonLd } from "@/components/JsonLd";
import { operatorNode, organizationNode, website } from "@/lib/schema";
import { homeEn } from "@/lib/content";

export const metadata: Metadata = {
  metadataBase: new URL("https://anglerescape.com"),
  title: {
    default: homeEn.title,
    template: "%s",
  },
  description: homeEn.description,
  applicationName: "Angler Escape",
  robots: { index: true, follow: true },
  other: {
    "google-adsense-account": "ca-pub-2744930871626192",
  },
  openGraph: {
    siteName: "Angler Escape",
    type: "website",
    locale: "en_US",
    alternateLocale: ["zh_CN"],
  },
};

export default function EnLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <SeasonHead />
      </head>
      <body>
        <Clarity />
        <Analytics locale="en" />
        <JsonLd data={[organizationNode("en"), operatorNode("en"), website("en")]} />
        {children}
      </body>
    </html>
  );
}
