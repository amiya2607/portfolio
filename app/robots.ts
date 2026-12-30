import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Default is allow-everything for a public portfolio. The AI-crawler user
// agents are listed explicitly (even though they'd already be allowed by
// the wildcard) so it's clear and intentional that this site wants to be
// read, indexed and cited by AI assistants and answer engines -- not just
// traditional search. See also /llms.txt.
const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "Meta-ExternalAgent",
  "Bytespider",
  "CCBot",
  "Amazonbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/" })),
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
