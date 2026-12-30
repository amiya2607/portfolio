import Link from "next/link";
import SceneBackground from "@/components/SceneBackground";
import SmoothScroll from "@/components/SmoothScroll";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <SmoothScroll />
      <SceneBackground />
      <div className="grain" aria-hidden="true" />

      <SiteNav />

      <main id="main" tabIndex={-1}>
        <section className="hero wrap">
          <div className="kicker">
            <span className="dot">●</span> 404
          </div>
          <h1 className="title">This page doesn&apos;t exist.</h1>
          <p className="hero-sub">
            Whatever you were looking for isn&apos;t here -- it may have moved, or the link&apos;s just
            wrong.
          </p>
          <div className="hero-links">
            <Link href="/" className="pill solid">
              Back home
            </Link>
            <Link href="/#work" className="pill">
              See my work
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
