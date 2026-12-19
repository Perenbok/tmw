"use client";

import SiteBuilderBlocks, { useSiteBuilder } from "@/components/SiteBuilderBlocks";
import { getVisibleBlocks } from "@/lib/siteBuilder";

export default function GeoFaqSection() {
  const { data } = useSiteBuilder();
  const faqBlocks = getVisibleBlocks(data, "home").filter(
    (b) => b.type === "faq"
  );

  if (faqBlocks.length === 0) return null;

  const faqSchemaItems = faqBlocks.flatMap((block) =>
    (block.items || []).map((it) => ({
      "@type": "Question",
      name: it.label,
      acceptedAnswer: {
        "@type": "Answer",
        text: it.content,
      },
    }))
  );

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqSchemaItems,
  };

  return (
    <>
      {faqSchemaItems.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      <SiteBuilderBlocks page="home" mode="all" onlyTypes={["faq"]} />
    </>
  );
}
