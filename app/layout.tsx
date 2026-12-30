import type { Metadata } from "next";
import { Unbounded, Manrope, Space_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { site } from "@/lib/site";
import { getProjects } from "@/lib/content";
import CommandPalette from "@/components/CommandPalette";
import "./globals.css";

const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["300", "500", "700"],
  variable: "--font-unbounded",
  display: "swap",
});
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});
const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  applicationName: `${site.name} Portfolio`,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    "Amiya Soni",
    "Full-stack developer",
    "React developer",
    "Next.js developer",
    "Node.js developer",
    "Shopify developer",
    "TypeScript engineer",
    "Python developer",
    "Golang developer",
    "Multi-agent systems engineer",
    "Software engineer portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: `${site.name} Portfolio`,
    title: `${site.name} — ${site.role}`,
    description: site.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.role}`,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const projects = await getProjects();
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    url: site.url,
    email: `mailto:${site.email}`,
    address: { "@type": "PostalAddress", addressLocality: site.location },
    sameAs: [site.github, site.linkedin],
    worksFor: { "@type": "Organization", name: "Videoselz (RealityShop)" },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Shri Shankaracharya Technical Campus (CSVTU)",
    },
    knowsAbout: [
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Python",
      "Golang",
      "Docker",
      "FastAPI",
      "Shopify app development",
      "GraphQL",
      "MongoDB",
      "PostgreSQL",
      "Multi-agent systems (MCP, A2A)",
      "Full-stack web development",
    ],
  };

  return (
    <html lang="en" className={`${unbounded.variable} ${manrope.variable} ${spaceMono.variable}`}>
      <head>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body>
        {children}
        <CommandPalette projects={projects} />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
