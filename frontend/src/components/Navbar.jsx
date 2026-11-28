
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { portfolio } from '../data/portfolio.js';

const links = [
  ['About', '#about'],
  ['Skills', '#skills'],
  ['Projects', '#projects'],
  ['Workflow', '#workflow'],
  ['Contact', '#contact'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 768) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const hasResume = Boolean(portfolio.resumeUrl?.trim());

  return (
    <header className="site-header">
      <nav className="nav container" aria-label="Main navigation">
        <a className="brand" href="#home" aria-label="Aditya home">
          <span className="brand-mark">
            A<span>S</span>
          </span>

          <span className="brand-copy">
            <strong>{portfolio.name.toUpperCase()}</strong>
            <small>AI & SOFTWARE ENGINEER</small>
          </span>
        </a>

        <button
          className="mobile-menu icon-button"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="main-navigation-links"
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>

        <div
          id="main-navigation-links"
          className={`nav-links ${open ? 'is-open' : ''}`}
        >
          <a className="nav-home" href="#home" onClick={() => setOpen(false)}>
            Home
          </a>

          {links.map(([label, href]) => (
            <a key={label} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}

          {hasResume && (
            <a
              className="button button-outline nav-resume"
              href={portfolio.resumeUrl}
              download="Aditya_Singh_Resume.pdf"
              onClick={() => setOpen(false)}
            >
              Resume <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </nav>
    </header>
  );
}
