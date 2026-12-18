"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LocalSeoSchema() {
  const [data, setData] = useState({
    company_name: "Tampa Mobile Welding LLC",
    phone: "(813) 755-7411",
    address: "9430 Lazy Lane, Tampa, FL 33614",
    service_areas: "Tampa, Brandon, Clearwater, St. Petersburg, Wesley Chapel, Riverview",
    geo_lat: "27.9506",
    geo_lng: "-82.4572",
    seo_description: "Mobile welding, structural steel, plasma cutting, and custom metal fabrication across Tampa Bay, FL.",
  });

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("company_name, phone, address, service_areas, geo_lat, geo_lng, seo_description")
      .eq("id", "main")
      .single()
      .then(({ data: s }) => {
        if (s) setData((prev) => ({ ...prev, ...s }));
      });
  }, []);

  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: data.company_name,
    description: data.seo_description,
    telephone: data.phone,
    url: "https://perenbok.github.io/tmw/",
    address: {
      "@type": "PostalAddress",
      streetAddress: "9430 Lazy Lane",
      addressLocality: "Tampa",
      addressRegion: "FL",
      postalCode: "33614",
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: Number(data.geo_lat) || 27.9506,
      longitude: Number(data.geo_lng) || -82.4572,
    },
    areaServed: data.service_areas.split(",").map((c) => c.trim()).filter(Boolean),
    priceRange: "$$",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
