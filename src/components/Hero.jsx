export default function Hero({ profile }) {
  return (
    <section className="hero" id="top">
      <div className="container hero-grid">
        <div className="hero-text">
          <span className="hero-badge">
            <span className="pulse" aria-hidden="true" />
            {profile.title}
          </span>
          <h1 className="hero-name">
            Hi, I&apos;m <span>{profile.firstName}</span> {profile.lastName}.
          </h1>
          <p className="hero-tagline">{profile.tagline}</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#contact">
              Get in touch
            </a>
            <a className="btn btn-ghost" href="#experience">
              See my experience
            </a>
          </div>
          {profile.heroTech?.length > 0 && (
            <div className="hero-tech">
              <span>I work with</span>
              <ul>
                {profile.heroTech.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
