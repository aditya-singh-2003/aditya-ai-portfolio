
import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { portfolio } from '../data/portfolio.js';

export default function Contact() {
  const hasEmail = Boolean(portfolio.email?.trim());
  const hasGithub = Boolean(portfolio.github?.trim());
  const hasLinkedin = Boolean(portfolio.linkedin?.trim());

  return (
    <section className="section contact-section" id="contact">
      <div className="container">
        <div className="contact-card">
          <div>
            <span className="eyebrow">LET'S CONNECT</span>

            <h2>
              Have a project or opportunity <span>in mind?</span>
            </h2>

            <p>
              I'm interested in software development and AI opportunities
              where I can contribute, learn and build useful products.
            </p>
          </div>

          {hasEmail && (
            <a
              className="button button-primary"
              href={`mailto:${portfolio.email}`}
            >
              <Mail size={17} />
              Get in touch
              <ArrowUpRight size={17} />
            </a>
          )}
        </div>

        <div className="footer-row">
          <span>
            © {new Date().getFullYear()} {portfolio.name}.
            Built with curiosity and code.
          </span>

          <div className="social-links">
            {hasGithub && (
              <a
                href={portfolio.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit GitHub profile"
              >
                <Github size={17} />
                GitHub
              </a>
            )}

            {hasLinkedin && (
              <a
                href={portfolio.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit LinkedIn profile"
              >
                <Linkedin size={17} />
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
