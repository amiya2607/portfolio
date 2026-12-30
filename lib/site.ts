export const site = {
  name: "Amiya Soni",
  role: "Full-Stack Engineer",
  tagline: "Full-stack engineer who ships end to end.",
  location: "Ahmedabad, India",
  email: "amiya2607@gmail.com",
  github: "https://github.com/amiya2607",
  linkedin: "https://linkedin.com/in/amiyasoni",
  // wa.me deep link: opens the visitor's own WhatsApp with this number and a
  // pre-filled message, which THEY send -- no backend, no WhatsApp Business,
  // no third-party API involved.
  whatsapp: "https://wa.me/917828233007?text=" + encodeURIComponent("Hi Amiya, I saw your portfolio and wanted to connect."),
  // Update once the real domain is live (also set NEXT_PUBLIC_SITE_URL in
  // Vercel to match). Used for canonical URLs, sitemap, robots and JSON-LD.
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://amiyasoni.dev",
  description:
    "Full-stack developer working across React, TypeScript, Node.js and the Shopify app ecosystem -- owning initiatives end to end, from architecture through launch.",
};
