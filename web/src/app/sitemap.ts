import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || 'https://sauceacad.com';
  return [
    { url: baseUrl, lastModified: new Date(), priority: 1 },
    { url: `${baseUrl}/11-plus-maths`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/gcse-maths`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/pricing`, lastModified: new Date(), priority: 0.8 },
    { url: `${baseUrl}/book-assessment`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/safeguarding`, lastModified: new Date(), priority: 0.7 },
    { url: `${baseUrl}/become-a-tutor`, lastModified: new Date(), priority: 0.7 },
  ];
}
