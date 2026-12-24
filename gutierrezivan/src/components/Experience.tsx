import { useExperiences } from "../data/experiences";
import type { ExperienceRole } from "../types/Experience";

function when({ startDate, endDate, dates }: ExperienceRole) {
  if (dates) return dates;
  if (startDate === endDate) return startDate;
  return `${startDate} to ${endDate ?? "now"}`;
}

// newest first whatever the order in the json
function newestFirst(roles: ExperienceRole[]) {
  const start = (role: ExperienceRole) => Date.parse(`1 ${role.startDate.replace(".", "")}`);
  return [...roles].sort((a, b) => start(b) - start(a));
}

export default function Experience() {
  const { data } = useExperiences();

  return (
    <section id="experience" aria-labelledby="experience-title">
      <h2 id="experience-title">Experience</h2>
      {data.map(({ organization, url, roles }) => (
        <article key={organization}>
          <h3>{url ? <a href={url}>{organization}</a> : organization}</h3>
          <ul>
            {newestFirst(roles).map((role) => (
              <li key={role.title + role.startDate}>
                {role.title} <time>{when(role)}</time>
                {role.blurb ? <p>{role.blurb}</p> : null}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
