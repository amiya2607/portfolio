import Preloader from "@/components/Preloader";
import SceneBackground from "@/components/SceneBackground";
import SmoothScroll from "@/components/SmoothScroll";
import SiteNav from "@/components/SiteNav";
import Hero from "@/components/Hero";
import ImpactStats from "@/components/ImpactStats";
import TechRing from "@/components/TechRing";
import About from "@/components/About";
import Services from "@/components/Services";
import WorkGrid from "@/components/WorkGrid";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { getProjects, getExperience, getSkills } from "@/lib/content";

// Re-check Supabase-backed content hourly so edits made in the Supabase
// table editor show up without a redeploy.
export const revalidate = 3600;

export default async function HomePage() {
  const [projects, experience, skills] = await Promise.all([getProjects(), getExperience(), getSkills()]);

  return (
    <>
      <Preloader />
      <SmoothScroll />
      <SceneBackground />
      <div className="grain" aria-hidden="true" />

      <SiteNav />

      <main id="main" tabIndex={-1}>
        <Hero />
        <ImpactStats />
        <TechRing skills={skills} />
        <About />
        <Services />
        <WorkGrid projects={projects} />
        <Experience items={experience} />
        <Contact />
      </main>

      <Footer />
    </>
  );
}
