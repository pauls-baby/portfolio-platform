import Architecture from '@/components/Architecture';
import TechIcon from '@/components/TechIcon';
import Typer from '@/components/Typer';
import {
  education,
  experience,
  featured,
  languages,
  leadership,
  profile,
  projects,
  skills,
  stats,
  tech,
  typerWords,
} from './cv';

const navLinks = [
  ['about', 'About'],
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['education', 'Education'],
] as const;

// Small helper for staggered reveal delays
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

export default function Home() {
  return (
    <>
      <div className="progress" id="progress" />
      <div className="bg" aria-hidden="true">
        <div className="grid-bg" />
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />
      </div>

      {/* ---------- Navigation ---------- */}
      <nav className="nav">
        <div className="nav-inner">
          <a className="brand" href="#top">PB.</a>
          <div className="nav-links">
            {navLinks.map(([id, label]) => (
              <a key={id} href={`#${id}`}>{label}</a>
            ))}
          </div>
          <a className="nav-cta" href="#contact">Let&apos;s talk</a>
        </div>
      </nav>

      <main id="top">
        {/* ---------- Hero ---------- */}
        <section className="hero">
          <div>
            <span className="pill reveal">
              <span className="pulse" />
              {profile.availability}
            </span>
            <h1 className="reveal" style={delay(100)}>
              Hi, I&apos;m <span className="grad-text">{profile.firstName}</span> <span className="wave">👋</span>
            </h1>
            <div className="typer reveal" style={delay(200)}>
              I build <Typer words={typerWords} />
            </div>
            <p className="hero-sub reveal" style={delay(300)}>{profile.intro}</p>
            <div className="cta reveal" style={delay(400)}>
              <a className="btn btn-primary" href="#projects">View my work →</a>
              <a className="btn" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
              <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              {profile.cvPdf && (
                <a className="btn" href={profile.cvPdf} download>Download CV</a>
              )}
            </div>
          </div>

          <div className="hero-visual reveal" style={delay(300)}>
            <div className="avatar-ring">
              <div className="avatar">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={profile.photo} alt={`Photo of ${profile.name}`} />
              </div>
            </div>
            <span className="chip-float f1">☸ Kubernetes</span>
            <span className="chip-float f2">🏗 Terraform</span>
            <span className="chip-float f3">☁️ AWS</span>
            <span className="chip-float f4">🐧 Linux</span>
            <div className="terminal" aria-hidden="true">
              <div className="term-bar">
                <i style={{ background: '#ff5f57' }} />
                <i style={{ background: '#febc2e' }} />
                <i style={{ background: '#28c840' }} />
              </div>
              <div className="term-body">
                <p className="cmd" style={{ animationDelay: '.8s' }}>terraform apply</p>
                <p className="dim" style={{ animationDelay: '1.4s' }}>Apply complete! 9 added</p>
                <p className="cmd" style={{ animationDelay: '2.2s' }}>uname -sm</p>
                <p className="dim" style={{ animationDelay: '2.8s' }}>Linux aarch64</p>
                <p className="cmd" style={{ animationDelay: '3.6s' }}>kubectl get nodes</p>
                <p className="hl" style={{ animationDelay: '4.2s' }}>vm-pp   <span className="ok">Ready</span>   arm64</p>
                <p className="cmd" style={{ animationDelay: '5s' }}>aws sts get-caller-identity</p>
                <p className="ok" style={{ animationDelay: '5.6s' }}>✔ authenticated via IAM role</p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Stats ---------- */}
        <div className="grid g4 stats">
          {stats.map((s, i) => (
            <div key={s.label} className="card stat reveal" style={delay(i * 100)}>
              {'value' in s && s.value !== undefined ? (
                <strong data-count={s.value} data-prefix={s.prefix} data-suffix={s.suffix}>
                  {`${s.prefix}${s.value}${s.suffix}`}
                </strong>
              ) : (
                <strong>{s.text}</strong>
              )}
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        {/* ---------- Tech marquee (two rows, opposite directions) ---------- */}
        {[tech, [...tech].reverse()].map((row, r) => (
          <div key={r} className={`marquee${r ? ' reverse' : ''}`} aria-hidden={r === 1}>
            <div className="marquee-track">
              {[...row, ...row].map((t, i) => (
                <span key={`${t.name}-${i}`} className="tech">
                  <TechIcon src={t.icon} name={t.name} />
                  {t.name}
                </span>
              ))}
            </div>
          </div>
        ))}

        {/* ---------- About ---------- */}
        <section id="about" className="section">
          <span className="kicker reveal">{'// about me'}</span>
          <h2 className="section-title reveal">
            Infrastructure that <span className="grad-text">builds itself</span>
          </h2>
          <div className="about">
            <p className="lead reveal" style={delay(100)}>{profile.summary}</p>
            <div className="facts">
              {[
                ['📍', 'Based in', profile.location, 'rgba(124,92,255,.18)'],
                ['🗓', 'Availability', 'Full-time from June 2027', 'rgba(34,211,238,.18)'],
                ['✈️', 'Mobility', profile.mobility, 'rgba(244,114,182,.18)'],
                ['💬', 'Languages', 'English C1 · German B1', 'rgba(251,191,36,.18)'],
              ].map(([icon, label, value, bg], i) => (
                <div key={label} className="card fact reveal" style={delay(150 + i * 80)}>
                  <span className="ico" style={{ background: bg }}>{icon}</span>
                  <div>
                    <small>{label}</small>
                    <b>{value}</b>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Skills ---------- */}
        <section id="skills" className="section">
          <span className="kicker reveal">{'// toolbox'}</span>
          <h2 className="section-title reveal">
            What I <span className="grad-text">work with</span>
          </h2>
          <div className="grid g2-fixed" style={{ marginTop: 30 }}>
            {skills.map((s, i) => (
              <div key={s.group} className="card skill-card reveal" style={delay(i * 100)}>
                <span className="bar" style={{ background: s.color }} />
                <h3><span className="emoji">{s.emoji}</span>{s.group}</h3>
                <ul className="chips">
                  {s.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Experience ---------- */}
        <section id="experience" className="section">
          <span className="kicker reveal">{'// experience'}</span>
          <h2 className="section-title reveal">
            Where I&apos;ve <span className="grad-text">shipped</span>
          </h2>
          <ol className="timeline reveal">
            {experience.map((job) => (
              <li key={job.company} className="t-item card">
                <div className="t-head">
                  <div>
                    <h3>{job.role}</h3>
                    <div className="company">
                      {job.company} <small>· {job.note}</small>
                    </div>
                  </div>
                  <span className="period">{job.period}</span>
                </div>
                <div className="groups">
                  {job.groups.map((g) => (
                    <div key={g.title} className="group">
                      <h4>{g.title}</h4>
                      <ul className="bullets">
                        {g.bullets.map((b) => <li key={b}>{b}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ol>

          <h3 className="subhead reveal">Leadership &amp; earlier experience</h3>
          <div className="grid g2">
            {leadership.map((l, i) => (
              <div key={l.role} className="card reveal" style={delay(i * 100)}>
                <div className="t-head">
                  <div>
                    <h3>{l.role}</h3>
                    <div className="company"><small>{l.org}</small></div>
                  </div>
                  <span className="period">{l.period}</span>
                </div>
                <ul className="bullets" style={{ marginTop: 16 }}>
                  {l.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Projects ---------- */}
        <section id="projects" className="section">
          <span className="kicker reveal">{'// projects'}</span>
          <h2 className="section-title reveal">
            Things I&apos;ve <span className="grad-text">built</span>
          </h2>

          <div className="card featured reveal">
            <div>
              <span className="badge">● {featured.status}</span>
              <h3>{featured.name}</h3>
              <p>{featured.description}</p>
              <ul className="chips sm">
                {featured.tags.map((t) => <li key={t}>{t}</li>)}
              </ul>
              <div className="links">
                {featured.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label} →</a>
                ))}
              </div>
            </div>
            <Architecture />
          </div>

          <div className="grid g3" style={{ marginTop: 24 }}>
            {projects.map((p, i) => (
              <article key={p.name} className="card project reveal" style={delay(i * 100)}>
                <span className="icon" style={{ background: `color-mix(in srgb, ${p.color} 22%, transparent)` }}>
                  {p.emoji}
                </span>
                <h3>{p.name}</h3>
                <span className="period" style={{ alignSelf: 'flex-start', marginTop: 8 }}>{p.period}</span>
                <p>{p.description}</p>
                <ul className="chips sm">
                  {p.tags.map((t) => <li key={t}>{t}</li>)}
                </ul>
                {p.links.length > 0 && (
                  <div className="links">
                    {p.links.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label} →</a>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* ---------- Education & languages ---------- */}
        <section id="education" className="section">
          <span className="kicker reveal">{'// education'}</span>
          <h2 className="section-title reveal">
            Always <span className="grad-text">learning</span>
          </h2>
          <div className="grid g3" style={{ marginTop: 30 }}>
            {education.map((e, i) => (
              <div key={e.degree} className="card edu reveal" style={delay(i * 100)}>
                <span className="icon" style={{ background: 'rgba(124,92,255,.18)' }}>{e.emoji}</span>
                <div>
                  <h3>{e.degree}</h3>
                  <div className="company"><small>{e.school}</small></div>
                  <div className="meta">{e.period}</div>
                  {e.detail && <p>{e.detail}</p>}
                </div>
              </div>
            ))}
            <div className="card lang-card reveal" style={delay(200)}>
              <h3>🌍 Languages</h3>
              {languages.map((l) => (
                <div key={l.name}>
                  <div className="lang"><b>{l.name}</b><span style={{ color: 'var(--muted)' }}>{l.level}</span></div>
                  <div className="meter">
                    <i style={{ '--w': `${l.percent}%` } as React.CSSProperties} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Contact ---------- */}
        <section id="contact" className="contact reveal">
          <span className="kicker">{"// what's next"}</span>
          <h2>
            Let&apos;s build something <span className="grad-text">reliable</span>.
          </h2>
          <p className="lead">
            I&apos;m looking for a full-time DevOps, Platform or Cloud Engineering role from June 2027 — in Germany,
            elsewhere in Europe, or remote.
          </p>
          <div className="cta">
            <a className="btn btn-primary" href={`mailto:${profile.email}`}>✉ {profile.email}</a>
            <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </section>
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} {profile.name} · Built with Next.js · Deployed to Cloudflare Pages by GitHub
        Actions ·{' '}
        <a href="https://github.com/pauls-baby/portfolio-platform" target="_blank" rel="noreferrer">Source</a>
      </footer>

      <a className="to-top" id="to-top" href="#top" aria-label="Back to top">↑</a>
    </>
  );
}
