
import {
  Accessibility,
  ArrowUpRight,
  CarFront,
  Github,
  ShieldCheck,
  Code2,
} from "lucide-react";

const projectIcons = {
  shield: ShieldCheck,
  car: CarFront,
  accessibility: Accessibility,
};

export default function Projects({ projects = [] }) {
  console.log("Projects received:", projects);
  return (
    <section className="section section-muted" id="projects">
      <div className="container">
        <div className="section-topline">
          <div className="section-heading">
            <span className="eyebrow">SELECTED WORK</span>
            <h2>
              Projects built to <span>solve problems.</span>
            </h2>
          </div>

          <p>
            Explore my software projects, technologies, and implementations.
          </p>
        </div>

        <div className="projects-grid">
          {projects.map((project) => {
            const Icon = projectIcons[project.icon] || Code2;

            const githubUrl =
              typeof project.github === "string"
                ? project.github.trim()
                : "";

            return (
              <article className="project-card" key={project.number}>
                <div
                  className={`project-art project-art-${project.icon || "default"}`}
                >
                  <span className="project-number">
                    {project.number}
                  </span>

                  <div className="project-art-icon">
                    <Icon size={42} strokeWidth={1.4} />
                  </div>

                  <span className="project-art-label">
                    {project.category}
                  </span>
                </div>

                <div className="project-body">
                  <div className="project-title-row">
                    <h3>{project.title}</h3>

                    {githubUrl && (
                      <a
                        className="project-github-button"
                        href={githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`GitHub repository for ${project.title}`}
                        title="Open GitHub repository"
                      >
                        <Github size={19} />
                      </a>
                    )}
                  </div>

                  <p>{project.description}</p>

                  <div className="tag-list">
                    {(Array.isArray(project.tags) ? project.tags : []).map(
                      (tag) => (
                        <span key={tag}>{tag}</span>
                      )
                    )}
                  </div>

                  {project.status && (
                    <div className="project-footnote">
                      {project.status}
                    </div>
                  )}

                  {githubUrl && (
                    <a
                      className="project-repository-button"
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github size={17} />
                      View GitHub Repository
                      <ArrowUpRight size={16} />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
