import React from "react";
import { getSeoConfig } from "@/lib/seo-store";

export default function StructuredData() {
  const { global } = getSeoConfig();
  const baseUrl = global.canonicalBaseUrl || "https://uchitatvam.com";

  // 1. Core Platform Graph
  const webAppSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${baseUrl}/#webapp`,
        name: global.siteName,
        url: baseUrl,
        applicationCategory: "HealthApplication",
        operatingSystem: "All (Web, iOS, Android PWA)",
        description: global.defaultDescription,
        browserRequirements: "Requires JavaScript. Requires HTML5.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
      },
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: global.siteName,
        url: baseUrl,
        logo: {
          "@type": "ImageObject",
          url: `${baseUrl}/uchitatvam-logo.svg`,
          width: 512,
          height: 512,
        },
        sameAs: [
          "https://twitter.com/UchitatvamFit",
          "https://instagram.com/uchitatvam.fit",
          "https://linkedin.com/company/uchitatvam",
        ],
        founder: [
          {
            "@type": "Person",
            name: "Neeraj Rekwar",
            jobTitle: "Lead Founder & Architect",
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: global.siteName,
        description: global.defaultDescription,
        publisher: {
          "@id": `${baseUrl}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: `${baseUrl}/blog?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      // AEO (Answer Engine Optimization) & Voice Search Speakable Schema
      ...(global.aeoEnabled
        ? [
            {
              "@type": "FAQPage",
              "@id": `${baseUrl}/#aeo-faq`,
              mainEntity: global.aeoFaqSnippets.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
            {
              "@type": "WebPage",
              "@id": `${baseUrl}/#speakable-page`,
              url: baseUrl,
              name: global.defaultTitle,
              speakable: {
                "@type": "SpeakableSpecification",
                cssSelector: global.aeoSpeakableSelectors,
              },
            },
          ]
        : []),
      // Local SEO Mandi Hubs
      ...global.locations.map((loc) => ({
        "@type": "LocalBusiness",
        "@id": `${baseUrl}/#loc-${loc.id}`,
        name: `${loc.name} - ${global.siteName}`,
        telephone: loc.phone,
        priceRange: loc.priceRange,
        address: {
          "@type": "PostalAddress",
          streetAddress: loc.address,
          addressLocality: loc.city,
          addressRegion: loc.state,
          postalCode: loc.postalCode,
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: loc.latitude,
          longitude: loc.longitude,
        },
        areaServed: loc.areaServed,
      })),
    ],
  };

  const serializeSafeJsonLd = (value: unknown): string =>
    JSON.stringify(value)
      .replace(/</g, "\\u003c")
      .replace(/>/g, "\\u003e")
      .replace(/&/g, "\\u0026")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");

  // 2. Active Schema Builder Snippets (automatically snippeted into root metadata)
  const activeCustomSchemas: { id: string; content: string }[] = [];
  if (Array.isArray(global.schemas)) {
    for (const snippet of global.schemas) {
      if (!snippet.enabled) continue;
      try {
        // Interpolate core template variables safely via JSON-encoded values
        const parsed = JSON.parse(snippet.jsonContent) as unknown;
        const hydrate = (node: unknown): unknown => {
          if (typeof node === "string") {
            return node
              .replace(/\{canonicalBaseUrl\}/g, baseUrl)
              .replace(/\{siteName\}/g, global.siteName)
              .replace(/\{defaultTitle\}/g, global.defaultTitle)
              .replace(/\{defaultDescription\}/g, global.defaultDescription);
          }
          if (Array.isArray(node)) return node.map(hydrate);
          if (node && typeof node === "object") {
            const out: Record<string, unknown> = {};
            for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
              if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
              out[k] = hydrate(v);
            }
            return out;
          }
          return node;
        };

        const safeId = String(snippet.id || "custom").replace(/[^a-zA-Z0-9_-]/g, "");
        activeCustomSchemas.push({
          id: safeId,
          content: serializeSafeJsonLd(hydrate(parsed)),
        });
      } catch (err) {
        console.warn("[StructuredData] Skipping malformed schema snippet:", err instanceof Error ? err.message : "Invalid JSON");
      }
    }
  }

  return (
    <>
      {/* Platform Graph */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(webAppSchema) }}
      />
      {/* Individual JSON-LD Schemas Built via SEO Command Center */}
      {activeCustomSchemas.map((s) => (
        <script
          key={s.id}
          id={`jsonld-${s.id}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: s.content }}
        />
      ))}
    </>
  );
}
