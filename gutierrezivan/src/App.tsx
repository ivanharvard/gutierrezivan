import { useEffect, useRef } from "react";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Sky from "./components/Sky";
import { getBio, PROFILE } from "./data/profile";

export default function App() {
  const fall = useRef<HTMLDivElement>(null);

  // the browser shows the root color when you scroll past either end
  // so it has to match the half you are in
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      document.documentElement.classList.toggle("fallen", entry.isIntersecting);
      document.querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", entry.isIntersecting ? "#050507" : "#f3f6fb");
    }, { rootMargin: "0px 0px -50% 0px" });
    watcher.observe(fall.current!);
    return () => watcher.disconnect();
  }, []);

  // the arrow is only there until you start scrolling
  useEffect(() => {
    const update = () => document.documentElement.classList.toggle("scrolled", scrollY > 30);
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);

  return (
    <main>
      <div className="realm heaven">
        <Sky realm="heaven" />

        <header className="hero">
          <h1>Ivan<br />Gutierrez</h1>
          <nav aria-label="Links">
            <a href={PROFILE.resumeUrl}>Resume</a>
            <a href={PROFILE.githubUrl}>GitHub</a>
            <a href={PROFILE.linkedinUrl}>LinkedIn</a>
            <a href="#contact">Email</a>
          </nav>
          <a className="down" href="#about" aria-label="Scroll down">
            <svg viewBox="0 0 16 28" width="16" height="28" aria-hidden="true">
              <path d="M8 1v25M1.5 19.5 8 26l6.5-6.5" />
            </svg>
          </a>
        </header>

        <div className="wrap" data-below-hero>
          <section id="about" aria-label="About">
            <img className="face" src="/images/portrait.png" alt="Ivan Gutierrez" width="208" height="208" />
            {getBio().map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
          <div className="gap" />
          <Projects />
        </div>

        <div className="dusk" />
      </div>

      <div className="realm fall" ref={fall}>
        <Sky realm="fall" />

        <div className="wrap">
          <Experience />
          <div className="gap" />
          <section className="contact" id="contact" aria-label="Contact">
            <a className="mail" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            <p>
              <a href={PROFILE.githubUrl}>GitHub</a>, <a href={PROFILE.linkedinUrl}>LinkedIn</a>,{" "}
              <a href={PROFILE.resumeUrl}>Resume</a>. Engravings by Gustave Doré.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
