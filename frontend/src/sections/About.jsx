import { GraduationCap, Lightbulb, Target } from 'lucide-react';
import { portfolio } from '../data/portfolio.js';

const highlights = [
  { icon: GraduationCap, title: 'Computer Science', text: 'B.Tech graduate with a foundation in programming and software engineering.' },
  { icon: Lightbulb, title: 'Curious builder', text: 'Enjoys learning by building, debugging, testing and improving real projects.' },
  { icon: Target, title: 'Career focus', text: 'Growing toward Python backend, AI engineering and Generative AI roles.' },
];

export default function About({ portfolio }) {
  return (
    <section className="section section-muted" id="about">
      <div className="container about-layout">
        <div className="section-heading"><span className="eyebrow">A LITTLE ABOUT ME</span><h2>Curiosity into <span>capability.</span></h2></div>
        <div className="about-content"><p className="section-lead">{portfolio.intro}</p><div className="highlight-grid">{highlights.map(({ icon: Icon, title, text }) => <article className="highlight-card" key={title}><div className="small-icon"><Icon size={20} /></div><h3>{title}</h3><p>{text}</p></article>)}</div></div>
      </div>
    </section>
  );
}
