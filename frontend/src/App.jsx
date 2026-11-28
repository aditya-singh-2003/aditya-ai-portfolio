
import { useEffect, useState } from "react";

import Navbar from "./components/Navbar.jsx";
import Hero from "./sections/Hero.jsx";
import About from "./sections/About.jsx";
import Skills from "./sections/Skills.jsx";
import Projects from "./sections/Projects.jsx";
import Workflow from "./sections/Workflow.jsx";
import Contact from "./sections/Contact.jsx";

import {
  portfolio as initialPortfolio,
  skills as initialSkills,
  projects as initialProjects,
  workflow as initialWorkflow,
} from "./data/portfolio.js";

import { getPortfolioData } from "./services/api.js";

export default function App() {
  const [data, setData] = useState({
    portfolio: initialPortfolio,
    skills: initialSkills,
    projects: initialProjects,
    workflow: initialWorkflow,
  });

  const [apiStatus, setApiStatus] = useState("connecting");

  useEffect(() => {
    let active = true;

    getPortfolioData()
      .then((apiData) => {
        if (active) {
       setData((currentData) => ({
       portfolio: apiData.portfolio ?? currentData.portfolio,
       skills: apiData.skills ?? currentData.skills,
       projects:
         Array.isArray(apiData.projects) && apiData.projects.length > 0
           ? apiData.projects
           : currentData.projects,
       workflow: apiData.workflow ?? currentData.workflow,
     }));

     setApiStatus("connected");
   }
})
      .catch((error) => {
        console.error("Portfolio API connection failed:", error);

        if (active) {
          setApiStatus("offline");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Navbar />

      {apiStatus === "offline" && (
        <div role="status" className="api-status">
          Showing saved portfolio data. The backend is currently unavailable.
        </div>
      )}

      <main>
        <Hero portfolio={data.portfolio} />
        <About portfolio={data.portfolio} />
        <Skills skills={data.skills} />
        <Projects projects={data.projects} />
        <Workflow workflow={data.workflow} />
        <Contact />
      </main>
    </>
  );
}
