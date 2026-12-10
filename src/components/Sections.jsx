import LivePreview from './LivePreview.jsx'
import { useState } from 'react'
import Section from './Section.jsx'

export function About({ profile }) {
  return (
    <Section id="about" kicker="About me" title="A bit about me">
      <div className="about-grid">
        <div className="about-text">
          {profile.bio.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <aside className="facts card" aria-label="Quick facts">
          <h3 className="facts-title">At a glance</h3>
          <dl className="facts-stats">
            {profile.stats.map((s) => (
              <div key={s.label}>
                <dd>{s.value}</dd>
                <dt>{s.label}</dt>
              </div>
            ))}
          </dl>
          {profile.hobbies?.length > 0 && (
            <div>
              <h3 className="facts-title">Outside of work</h3>
              <div className="chip-row">
                {profile.hobbies.map((h) => (
                  <span className="chip" key={h}>
                    {h}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </Section>
  )
}

export function Skills({ skills }) {
  return (
    <Section
      id="skills"
      kicker="Skills"
      title="Tools I work with"
      intro="From AI and LLM work to the backend, databases and cloud underneath it."
    >
      <div className="skills-grid">
        {skills.map((group, i) => (
          <div className={`skill-group card${i === 0 ? ' featured' : ''}`} key={group.category}>
            <h3>{group.category}</h3>
            <div className="chip-row">
              {group.items.map((s) => (
                <span className="chip" key={s}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

export function Experience({ experience }) {
  return (
    <Section id="experience" kicker="Experience" title="Where I've worked">
      <ol className="timeline">
        {experience.map((job) => {
          const current = /present/i.test(job.end)
          return (
            <li key={job.company + job.start} className={`job${current ? ' current' : ''}`}>
              <span className="job-dot" aria-hidden="true" />
              <div className="job-body card">
                <div className="job-top">
                  <h3>{job.role}</h3>
                  <span className="job-dates">
                    {job.start} – {job.end}
                  </span>
                </div>
                <div className="job-company">
                  {job.company}
                  {current && <span className="tag-now">Current</span>}
                </div>
                {job.highlights?.length > 0 && (
                  <ul>
                    {job.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}

// Links that start with / (the bundled demos) must follow the site's base path, e.g. /portfolio/ on GitHub Pages.
const onSite = (url) => (url.startsWith('/') ? import.meta.env.BASE_URL.replace(/\/$/, '') + url : url)

export function Projects({ projects }) {
  return (
    <Section id="projects" kicker="Projects" title="Things I've built" intro="Each card shows the real app running. Click a preview to open it full size.">
      <div className="projects-grid">
        {projects.map((p) => (
          <article className="project card" key={p.title}>
            {p.link ? (
              <LivePreview src={onSite(p.link)} title={p.title} />
            ) : (
              p.image && <img src={p.image} alt={`Screenshot of ${p.title}`} loading="lazy" />
            )}
            <div className="project-body">
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              {p.tags?.length > 0 && (
                <div className="chip-row">
                  {p.tags.map((t) => (
                    <span className="chip" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
              )}
              <div className="project-links">
                {p.link && (
                  <a href={onSite(p.link)} target="_blank" rel="noreferrer">
                    Live demo ↗
                  </a>
                )}
                {p.code && (
                  <a href={p.code} target="_blank" rel="noreferrer">
                    Source code ↗
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </Section>
  )
}

export function Education({ education }) {
  return (
    <Section id="education" kicker="Education" title="Education">
      <div className="edu-list">
        {education.map((e) => (
          <div className="edu card" key={e.school}>
            <div className="edu-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 9.5 12 5l10 4.5-10 4.5L2 9.5Z" />
                <path d="M6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5" />
                <path d="M22 9.5V15" />
              </svg>
            </div>
            <div className="edu-main">
              <h3>{e.degree}</h3>
              <p>
                {e.school} · {e.location}
              </p>
            </div>
            <span className="job-dates">
              {e.start} – {e.end}
            </span>
          </div>
        ))}
      </div>
    </Section>
  )
}

export function Contact({ profile }) {
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.getSelection()?.selectAllChildren(document.getElementById('contact-email'))
    }
  }

  return (
    <section className="section contact-section" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="contact card">
          <span className="kicker">Contact</span>
          <h2 className="section-title" id="contact-title">
            Let&apos;s build something together
          </h2>
          <p className="contact-lead">
            Have a project, a role, or an AI idea you want to bring to life? I&apos;d love to hear
            about it. Send me a message and I&apos;ll get back to you.
          </p>
          {profile.email && (
            <div className="email-row">
              <a id="contact-email" className="email" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
              <button type="button" className="btn btn-soft" onClick={copyEmail}>
                {copied ? 'Copied ✓' : 'Copy email'}
              </button>
            </div>
          )}
          <div className="social-row">
            {profile.email && (
              <a className="btn btn-primary" href={`mailto:${profile.email}`}>
                Send an email
              </a>
            )}
            {profile.linkedin && (
              <a className="btn btn-ghost" href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
            )}
            {profile.github && (
              <a className="btn btn-ghost" href={profile.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

const YEAR = new Date().getFullYear()

export function Footer({ profile, onSecret }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span>
          {/* Clicking only the © symbol opens the hidden update board (email-code protected). */}
          <span className="secret-trigger" onClick={onSecret}>
            ©
          </span>{' '}
          {YEAR} {profile.fullName}
        </span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  )
}
