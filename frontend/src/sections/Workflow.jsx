import { workflow } from '../data/portfolio.js';

export default function Workflow({ workflow }) {
  return (
    <section className="section" id="workflow"><div className="container"><div className="section-heading centered"><span className="eyebrow">HOW I BUILD</span><h2>A workflow built on <span>iteration.</span></h2><p>Good software is not only about writing code. It is about understanding, validating and improving.</p></div><div className="workflow-grid">{workflow.map((item) => <article className="workflow-step" key={item.step}><span className="workflow-number">{item.step}</span><div className="workflow-line" /><h3>{item.title}</h3><p>{item.description}</p></article>)}</div></div></section>
  );
}
