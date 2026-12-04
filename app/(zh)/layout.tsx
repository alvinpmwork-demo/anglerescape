import type { Metadata } from "next";
import { Clarity } from "@/components/Clarity";
import { Analytics } from "@/components/Analytics";
import "../globals.css";
import { SeasonHead } from "@/components/SeasonHead";
import { JsonLd } from "@/components/JsonLd";
import { operatorNode, organizationNode, website } from "@/lib/schema";
import { homeZh } from "@/lib/content";

export const metadata: Metadata = {
  metadataBase: new URL("https://anglerescape.com"),
  title: {
    default: homeZh.title,
    template: "%s",
  },
  description: homeZh.description,
  applicationName: "钓鱼佬大逃亡",
  robots: { index: true, follow: true },
  other: {
    "google-adsense-account": "ca-pub-2744930871626192",
  },
  openGraph: {
    siteName: "钓鱼佬大逃亡",
    type: "website",
    locale: "zh_CN",
    alternateLocale: ["en_US"],
  },
};

export default function ZhLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hans" suppressHydrationWarning>
      <head>
        <SeasonHead />
      </head>
      <body>
        <Clarity />
        <Analytics locale="zh" />
        <JsonLd data={[organizationNode("zh"), operatorNode("zh"), website("zh")]} />
        {children}
      </body>
    </html>
  );
}
