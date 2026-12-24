import Experience from "./components/Experience";
import EffectPicker from "./components/EffectPicker";
import Projects from "./components/Projects";
import Sky from "./components/Sky";
import { getBio, PROFILE } from "./data/profile";

export default function App() {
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

      <div className="realm fall">
        <Sky realm="fall" />

        <div className="wrap">
          <Experience />
          <div className="gap" />
          <section className="contact" id="contact" aria-label="Contact">
            <a className="mail" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            <p>
              <a href={PROFILE.githubUrl}>GitHub</a>, <a href={PROFILE.linkedinUrl}>LinkedIn</a>,{" "}
              <a href={PROFILE.resumeUrl}>resume</a>. Engravings by Gustave Doré.
            </p>
          </section>
        </div>
      </div>
      <EffectPicker />
    </main>
  );
}
