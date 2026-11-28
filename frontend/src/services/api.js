
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function request(path) {
  const response = await fetch(`${API_BASE_URL}${path}`);

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json();
}

export async function getPortfolioData() {
  const [profile, skillGroups, apiProjects, workflow] =
    await Promise.all([
      request("/api/profile"),
      request("/api/skills"),
      request("/api/projects"),
      request("/api/workflow"),
    ]);

  const categoryNames = {
    programming: "Programming",
    frontend: "Frontend",
    backend: "Backend",
    databases: "Data",
    ai_ml: "AI",
    tools: "Tools",
  };

  const skills = Object.entries(skillGroups).flatMap(
    ([category, names]) =>
      names.map((name) => ({
        name,
        category: categoryNames[category] || category,
        detail: `Skills and tools in ${categoryNames[category] || category}`,
      }))
  );

  const projects = apiProjects.map((project, index) => {
    let icon = "shield";

    if (project.id === "car-rental-management") {
      icon = "car";
    } else if (project.id === "accessible-opportunity-portal") {
      icon = "accessibility";
    }

    return {
      number: String(index + 1).padStart(2, "0"),
      title: project.name,
      category: project.technologies.slice(0, 2).join(" · "),
      description: project.description,
      tags: project.technologies,
      icon,
      status: project.status,
      github: project.github || "",
    };
  });

  return {
    portfolio: {
      name: profile.name,
      role: profile.title,
      headline: `Building useful software with code and AI.`,
      intro: profile.introduction,
      location: profile.location,
      email: profile.links.email || "",
      github: profile.links.github || "",
      linkedin: profile.links.linkedin || "",
      resumeUrl: profile.links.resume || "/resume.pdf",
    },
    skills,
    projects,
    workflow: workflow.map((item) => ({
      step: String(item.step).padStart(2, "0"),
      title: item.title,
      description: item.description,
    })),
  };
}
