import { useEffect, useRef, useState } from 'react';
import local from './data.json';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Section({ id, title, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (reduced()) return el.classList.add('in');
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (el.classList.add('in'), io.disconnect()), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section id={id} ref={ref} className="sec reveal">
      <h2><span className="dim">~/</span>{title}</h2>
      {children}
    </section>
  );
}

function Hero({ d }) {
  const lines = d.terminal;
  const total = lines.reduce((n, l) => n + l.cmd.length + l.out.length, 0);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (reduced()) return setT(total);
    if (t >= total) return;
    const id = setTimeout(() => setT(t + 1), 26);
    return () => clearTimeout(id);
  }, [t, total]);
  let left = t;
  const rows = lines.map((l) => {
    const c = l.cmd.slice(0, Math.max(0, left)); left -= l.cmd.length;
    const o = l.out.slice(0, Math.max(0, left)); left -= l.out.length;
    return { c, o };
  }).filter((r) => r.c.length);
  return (
    <header className="hero">
      <div className="term" role="img" aria-label={`Terminal introducing ${d.name}`}>
        <div className="bar"><i /><i /><i /><span>chandu@portfolio: ~</span></div>
        <div className="body">
          {rows.map((r, i) => (
            <p key={i}><span className="ps">$</span> {r.c}{r.o && <><br /><span className="out">{r.o}</span></>}
              {i === rows.length - 1 && <span className="cursor" />}</p>
          ))}
        </div>
      </div>
      <h1>{d.name}</h1>
      <p className="sub">{d.role} building AI-integrated web applications. Open to full-stack roles.</p>
      <div className="cta">
        <a className="btn primary" href="/resume.pdf" download>Download resume</a>
        <a className="btn" href="#projects">View projects</a>
        <a className="btn" href={d.github} target="_blank" rel="noreferrer">GitHub</a>
      </div>
    </header>
  );
}

export default function App() {
  const [d, setD] = useState(local);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  useEffect(() => { fetch('/api/portfolio').then((r) => r.ok && r.json()).then((j) => j && j.name && setD(j)).catch(() => {}); }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('theme', theme); }, [theme]);

  return (
    <>
      <nav className="nav">
        <a href="#top" className="logo">mmcg</a>
        <div>
          {['about', 'experience', 'projects', 'skills', 'contact'].map((s) => <a key={s} href={`#${s}`}>{s}</a>)}
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? 'light' : 'dark'}
          </button>
        </div>
      </nav>
      <main id="top">
        <Hero d={d} />

        <Section id="about" title="about">
          <div className="about">
            <img src="/profile.png" alt={`Portrait of ${d.name}`} width="180" height="180" />
            <div>{d.about.map((p, i) => <p key={i}>{p}</p>)}<p className="dim">{d.location}</p></div>
          </div>
        </Section>

        <Section id="experience" title="experience">
          {d.experience.map((e) => (
            <article key={e.title} className="job">
              <h3>{e.title}, {e.org}</h3>
              <p className="dim">{e.period}</p>
              <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </article>
          ))}
        </Section>

        <Section id="projects" title="projects">
          <div className="projects">
            {d.projects.map((p) => (
              <article key={p.name} className={`proj ${p.featured ? 'big' : ''}`}>
                <div className="bar"><i /><i /><i /><span>{p.file}.md</span></div>
                <div className="pad">
                  <h3>{p.name}</h3>
                  <p>{p.desc}</p>
                  <ul className="tags">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                  {p.repo && <a className="link" href={p.repo} target="_blank" rel="noreferrer">View source on GitHub</a>}
                  {p.live_link && <a className="link" href={p.live_link} target="_blank" rel="noreferrer">Live Link</a>}
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section id="skills" title="skills">
          <dl className="skills">
            {Object.entries(d.skills).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v.join(', ')}</dd></div>)}
          </dl>
          <h3 className="h3">Education</h3>
          {d.education.map((e) => <p key={e.title} className="edu"><strong>{e.title}</strong>, {e.org} <span className="dim">({e.period}, {e.note})</span></p>)}
          <h3 className="h3">Certifications</h3>
          <ul className="plain">{d.certs.map((c) => <li key={c}>{c}</li>)}</ul>
        </Section>

        <Section id="contact" title="contact">
          <p>Hiring for a full-stack or MERN role? Email is the fastest way to reach me.</p>
          <p className="contact">
            <a href={`mailto:${d.email}`}>{d.email}</a>
            <a href={`tel:${d.phone.replace(/\s/g, '')}`}>{d.phone}</a>
            <a href={d.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={d.github} target="_blank" rel="noreferrer">GitHub</a>
          </p>
        </Section>
      </main>
      <footer className="foot dim">Built with the MERN stack by {d.name}</footer>
    </>
  );
}
