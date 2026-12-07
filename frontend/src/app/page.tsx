import type { Metadata } from "next";
import { Suspense } from "react";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import { HomepageContent } from "@/components/marketplace/homepage-content";
import { publicCategories, publicHomeFeed } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Bejesa — Buy and sell locally",
  description:
    "Buy and sell cars, phones, electronics, property, fashion and more near you on Bejesa.",
  alternates: { canonical: "/" },
};

async function HomepageData() {
  const [categories, feed] = await Promise.all([
    publicCategories(),
    publicHomeFeed("GH"),
  ]);

  return (
    <HomepageContent
      initialCategories={categories ?? []}
      initialFeed={feed ?? undefined}
    />
  );
}

export default async function HomePage() {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://bejesa.com"
  ).replace(/\/+$/, "");
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Bejesa",
      alternateName: ["Bejesa Ghana", "Bejesa Ghana"],
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        "@id": `${siteUrl}/#logo`,
        url: `${siteUrl}/brand/marketlift-mark.png`,
        contentUrl: `${siteUrl}/brand/marketlift-mark.png`,
        width: 512,
        height: 512,
        caption: "Bejesa",
      },
      image: { "@id": `${siteUrl}/#logo` },
      description:
        "Bejesa is an online marketplace for local classified listings, connecting buyers and sellers of vehicles, property, electronics, fashion and everyday items.",
      areaServed: {
        "@type": "Country",
        name: "Ghana",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "Bejesa",
      alternateName: [
        "Bejesa Ghana",
        "Bejesa Ghana",
        "bejesa.com",
      ],
      url: siteUrl,
      description:
        "Marketplace for buying and selling through local classified listings.",
      inLanguage: ["en", "pt-BR"],
      publisher: { "@id": `${siteUrl}/#organization` },
      about: { "@id": `${siteUrl}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${siteUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <MarketplaceShell>
        <Suspense fallback={<HomepageContent />}>
          <HomepageData />
        </Suspense>
      </MarketplaceShell>
    </>
  );
}
