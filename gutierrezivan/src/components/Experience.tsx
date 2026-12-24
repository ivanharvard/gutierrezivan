import { useExperiences } from "../data/experiences";
import type { ExperienceRole } from "../types/Experience";

function when({ startDate, endDate }: ExperienceRole) {
  if (startDate === endDate) return startDate;
  return `${startDate} to ${endDate ?? "now"}`;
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
            {roles.map((role) => (
              <li key={role.title + role.startDate}>
                {role.title} <time>{when(role)}</time>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
