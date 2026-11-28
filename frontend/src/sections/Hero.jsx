import { ArrowDownRight, ArrowUpRight, Code2, Sparkles } from 'lucide-react';
import AssistantAvatar from '../components/AssistantAvatar.jsx';

export default function Hero({ portfolio }) {
  return (
    <section className="hero section" id="home">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="eyebrow"><span /> PYTHON <b>·</b> AI <b>·</b> FULL-STACK</div>
          <h1>{portfolio.headline.split(' with ')[0]} <span>with code.</span></h1>
          <p className="hero-intro">Hi, I'm <strong>{portfolio.name}</strong> — a software developer exploring AI and Generative AI to build real-world solutions. I enjoy turning ideas into intelligent, user-friendly products.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#projects"><Code2 size={18} /> Explore projects <ArrowUpRight size={17} /></a>
            <a className="button button-soft" href="#assistant"><Sparkles size={18} /> Meet my AI assistant</a>
          </div>
          <div className="hero-stats">
            <div><strong>Python</strong><span>Core language</span></div>
            <div><strong>AI & GenAI</strong><span>Learning focus</span></div>
            <div><strong>Full-stack</strong><span>Web development</span></div>
          </div>
          <a className="scroll-cue" href="#about">Scroll to explore <ArrowDownRight size={15} /></a>
        </div>
        <div id="assistant" className="hero-assistant"><AssistantAvatar /></div>
      </div>
    </section>
  );
}
