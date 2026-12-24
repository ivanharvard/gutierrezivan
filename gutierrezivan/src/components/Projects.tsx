import { Fragment } from "react";
import { useProjects } from "../data/projects";
import type { Project } from "../types/Project";

function Title({ project }: { project: Project }) {
  const name = project.shortTitle ?? project.title;
  const url = project.codeUrl ?? project.liveUrl;
  return url ? <a href={url}>{name}</a> : name;
}

function liveLabel(url: string) {
  if (url.endsWith(".pdf")) return "Poster";
  if (url.includes("pypi.org")) return "PyPI";
  if (url.includes("crates.io")) return "Crate";
  return "Website";
}

export default function Projects() {
  const { data } = useProjects();
  const featured = data.filter((project) => project.featured);
  const rest = data.filter((project) => !project.featured);

  return (
    <section id="projects" aria-labelledby="projects-title">
      <h2 id="projects-title">Projects</h2>

      {featured.map((project) => (
        <article key={project.title}>
          <h3><Title project={project} /></h3>
          <p>{project.blurb}</p>
          {project.sample ? (
            <>
              <p>{project.sample.note}</p>
              <pre tabIndex={0}>{project.sample.code}</pre>
            </>
          ) : null}
          {project.liveUrl && project.codeUrl ? (
            <p><a href={project.liveUrl}>{liveLabel(project.liveUrl)}</a></p>
          ) : null}
        </article>
      ))}

      <p className="also">
        Also:{" "}
        {rest.map((project, i) => (
          <Fragment key={project.title}>
            {i > 0 ? ", " : null}
            <Title project={project} />
          </Fragment>
        ))}.
      </p>
    </section>
  );
}
