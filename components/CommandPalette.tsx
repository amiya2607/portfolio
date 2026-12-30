"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { Project } from "@/lib/content";
import { site } from "@/lib/site";

type Command = {
  id: string;
  label: string;
  group: string;
  hint?: string;
  run: () => void;
};

export default function CommandPalette({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";

  const goToSection = (id: string) => {
    if (isHome) {
      const target = document.getElementById(id);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (target) {
        if (window.__lenis) window.__lenis.scrollTo(target, { duration: 1.1 });
        else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        return;
      }
    }
    router.push(`/#${id}`);
  };

  const commands = useMemo<Command[]>(() => {
    const sectionCmds: Command[] = [
      { id: "sec-work", label: "Go to: Selected work", group: "Navigate", run: () => goToSection("work") },
      { id: "sec-about", label: "Go to: About", group: "Navigate", run: () => goToSection("about") },
      { id: "sec-experience", label: "Go to: Experience", group: "Navigate", run: () => goToSection("experience") },
      { id: "sec-contact", label: "Go to: Contact", group: "Navigate", run: () => goToSection("contact") },
    ];
    const pageCmds: Command[] = [
      { id: "page-resume", label: "Open résumé", group: "Pages", run: () => router.push("/resume") },
      { id: "page-stack", label: "Open stack & tools", group: "Pages", run: () => router.push("/stack") },
      {
        id: "page-resume-pdf",
        label: "Download résumé (PDF)",
        group: "Pages",
        run: () => {
          const a = document.createElement("a");
          a.href = "/resume.pdf";
          a.download = "";
          a.click();
        },
      },
    ];
    const projectCmds: Command[] = projects.map((p) => ({
      id: `project-${p.slug}`,
      label: p.title,
      group: "Projects",
      hint: p.tags.join(" · "),
      run: () => router.push(`/work/${p.slug}`),
    }));
    const contactCmds: Command[] = [
      { id: "contact-email", label: `Email — ${site.email}`, group: "Contact", run: () => (window.location.href = `mailto:${site.email}`) },
      { id: "contact-github", label: "Open GitHub", group: "Contact", run: () => window.open(site.github, "_blank", "noopener") },
      { id: "contact-linkedin", label: "Open LinkedIn", group: "Contact", run: () => window.open(site.linkedin, "_blank", "noopener") },
    ];
    return [...sectionCmds, ...pageCmds, ...projectCmds, ...contactCmds];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects, isHome, router]);

  const filtered = useMemo(() => {
    // Strip accents before comparing: "resume" (how almost everyone types
    // it) should still match the "Open résumé" command. Without this a
    // plain-ASCII search for our own most-obvious command came up empty.
    const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const q = fold(query.trim());
    if (!q) return commands;
    return commands.filter((c) => fold(c.label).includes(q) || fold(c.group).includes(q));
  }, [commands, query]);

  const [active, setActive] = useState(0);

  useEffect(() => {
    setActive(0);
  }, [query, open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isK = e.key.toLowerCase() === "k";
      if ((e.metaKey || e.ctrlKey) && isK) {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery("");
      requestAnimationFrame(() => inputRef.current?.focus());
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function run(cmd: Command) {
    setOpen(false);
    cmd.run();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[active]) run(filtered[active]);
    }
  }

  if (!open) {
    return (
      <button
        className="cmdk-trigger mono"
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
        type="button"
      >
        <span>⌘K</span>
      </button>
    );
  }

  let lastGroup = "";

  return (
    <div className="cmdk-overlay" role="dialog" aria-modal="true" aria-label="Command palette" onClick={() => setOpen(false)}>
      <div className="cmdk-panel" onClick={(e) => e.stopPropagation()}>
        <div className="cmdk-input-row">
          <span className="mono cmdk-prompt">⌘</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Jump to a section, project or page…"
            aria-label="Search commands"
          />
          <button className="cmdk-close" onClick={() => setOpen(false)} aria-label="Close command palette" type="button">
            Esc
          </button>
        </div>
        <div className="cmdk-list" role="listbox">
          {filtered.length === 0 && <div className="cmdk-empty">No matches.</div>}
          {filtered.map((c, i) => {
            const showGroup = c.group !== lastGroup;
            lastGroup = c.group;
            return (
              <div key={c.id}>
                {showGroup && <div className="cmdk-group mono">{c.group}</div>}
                <div
                  role="option"
                  aria-selected={i === active}
                  className={`cmdk-item${i === active ? " is-active" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => run(c)}
                >
                  <span>{c.label}</span>
                  {c.hint && <span className="cmdk-hint mono">{c.hint}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
