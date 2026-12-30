import { site } from "@/lib/site";
import RevealOnScroll from "./RevealOnScroll";
import ContactForm from "./ContactForm";

export default function Contact() {
  return (
    <section id="contact" className="wrap">
      <RevealOnScroll className="contact-box">
        <div className="kicker">Contact</div>
        <h2>
          Let&apos;s build <span className="grad-text">something worth shipping.</span>
        </h2>
        <p className="lead">
          Open to full-stack roles anywhere in India, or in Dubai, Singapore, Europe — remote included.
          Happy to talk relocation or sponsorship if that&apos;s part of the role. If that&apos;s you, say hello.
        </p>
        <div className="contact-row">
          <a href={`mailto:${site.email}`} className="mail-link">
            {site.email}
          </a>
        </div>
        <div className="social">
          <a href={site.github} target="_blank" rel="noopener">
            GitHub
          </a>
          <a href={site.linkedin} target="_blank" rel="noopener">
            LinkedIn
          </a>
          <a href={site.whatsapp} target="_blank" rel="noopener">
            WhatsApp
          </a>
          <a href="/resume.pdf" download>
            Resume ↓
          </a>
        </div>
        <ContactForm />
      </RevealOnScroll>
    </section>
  );
}
