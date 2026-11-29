import type { Project } from "../types";

export function ProjectList({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return <p>No projects yet.</p>;

  return (
    <>
      {projects.map((project) => (
        <section key={project.id}>
          <h2>{project.name}</h2>
        </section>
      ))}
    </>
  );
}
