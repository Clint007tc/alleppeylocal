import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.hiddenroadtours.com";

  return [
    {
      url: `${baseUrl}/`,
      lastModified: "2026-09-25",
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/morning-experience-detail`,
      lastModified: "2026-09-25",
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/evening-experience-detail`,
      lastModified: "2026-09-25",
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: "2026-09-25",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified: "2026-09-25",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: "2026-09-25",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/private-experiences`,
      lastModified: "2026-09-25",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: "2026-09-25",
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: "2026-09-25",
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/cancellation-policy`,
      lastModified: "2026-09-25",
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];
}