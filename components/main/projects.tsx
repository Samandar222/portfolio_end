import { ProjectCard } from "@/components/sub/project-card";
import { PROJECTS as STATIC_PROJECTS } from "@/constants";
import { fetchProjects } from "@/lib/api";

export const Projects = async () => {
  // Backend is the source of truth. If it's unreachable (e.g. not deployed
  // yet, or briefly down) we fall back to the static list in constants/index.ts
  // so the site still renders correctly.
  const projects = (await fetchProjects()) ?? STATIC_PROJECTS;

  return (
    <section
      id="projects"
      className="flex flex-col items-center justify-center py-20"
    >
      <h1 className="text-[40px] font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-cyan-500 py-20">
        Loyihalarim
      </h1>
      <div className="h-full w-full flex flex-col md:flex-row gap-10 px-10">
        {projects.map((project) => (
          <ProjectCard
            key={project.title}
            src={project.image}
            title={project.title}
            description={project.description}
            link={project.link}
            github={project.github ?? undefined}
          />
        ))}
      </div>
    </section>
  );
};
