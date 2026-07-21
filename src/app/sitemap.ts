import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://jarvis-os.example.com";
  return [
    { url: `${base}/`, lastModified: new Date(), priority: 1 },
    { url: `${base}/login`, lastModified: new Date(), priority: 0.5 },
    { url: `${base}/register`, lastModified: new Date(), priority: 0.5 },
  ];
}
