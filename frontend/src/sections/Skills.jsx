import { ArrowUpRight, Braces, BrainCircuit, Database, Layers3, Workflow } from 'lucide-react';
import { skills } from '../data/portfolio.js';

const icons = { Programming: Braces, AI: BrainCircuit, Frontend: Layers3, Backend: Workflow, Data: Database, Tools: ArrowUpRight };

export default function Skills({ skills }) {
  return (
    <section className="section" id="skills">
      <div className="container"><div className="section-heading centered"><span className="eyebrow">MY TOOLKIT</span><h2>Technologies I <span>work with.</span></h2><p>My current skills and the tools I am building with. I keep learning through practical projects.</p></div>
        <div className="skills-grid">{skills.map((skill) => { const Icon = icons[skill.category] || Braces; return <article className="skill-card" key={skill.name}><div className="skill-icon"><Icon size={22} /></div><div className="skill-copy"><span>{skill.category}</span><h3>{skill.name}</h3><p>{skill.detail}</p></div><span className="card-arrow"><ArrowUpRight size={17} /></span></article>; })}</div>
      </div>
    </section>
  );
}
