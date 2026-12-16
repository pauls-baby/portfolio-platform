import Architecture from '@/components/Architecture';
import LiveStats from '@/components/LiveStats';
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

// Staggered reveal delays and two-digit numbering ("01", "02", …)
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;
const num = (i: number) => String(i + 1).padStart(2, '0');
// Muted accent colours, cycled across skill groups and project cards
const accents = ['var(--gold)', 'var(--teal)', 'var(--blue)', 'var(--rose)', 'var(--sage)'];
const accent = (i: number, ms = 0) =>
  ({ '--accent': accents[i % accents.length], '--d': `${ms}ms` }) as React.CSSProperties;
// The four chips floating around the photo
const floatChips = ['Kubernetes', 'Terraform', 'AWS', 'Linux'].map(
  (name) => tech.find((t) => t.name === name) ?? { name, icon: '' },
);

export default function Home() {
  return (
    <>
      <div className="progress" id="progress" />
      <div className="bg" aria-hidden="true">
        <div className="grid-bg" />
        <div className="glow" />
        <div className="glow g2" />
        <div className="glow g3" />
      </div>

      {/* ---------- Navigation ---------- */}
      <nav className="nav">
        <div className="nav-inner">
          <a className="brand" href="#top">PB<span>.</span></a>
          <div className="nav-links">
            {navLinks.map(([id, label]) => (
              <a key={id} href={`#${id}`}>{label}</a>
            ))}
          </div>
          <a className="nav-cta" href="#contact">Get in touch</a>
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
              Pauls <span className="accent">Baby</span>
            </h1>
            <p className="hero-title reveal" style={delay(180)}>{profile.title}</p>
            <div className="typer reveal" style={delay(240)}>
              I build <Typer words={typerWords} />
            </div>
            <p className="hero-sub reveal" style={delay(320)}>{profile.intro}</p>
            <div className="rule reveal" style={delay(380)} />
            <div className="cta reveal" style={delay(440)}>
              <a className="btn btn-primary" href="#projects">View my work</a>
              <a className="btn" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
              <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              {profile.cvPdf && (
                <a className="btn" href={profile.cvPdf} download>Download CV</a>
              )}
            </div>
          </div>

          <div className="hero-visual reveal" style={delay(300)}>
            <div className="portrait">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={profile.photo} alt={`Photo of ${profile.name}`} />
            </div>
            {floatChips.map((c, i) => (
              <span key={c.name} className={`chip-float f${i + 1}`}>
                <TechIcon src={c.icon} name={c.name} />
                {c.name}
              </span>
            ))}
            <div className="terminal" aria-hidden="true">
              <div className="term-bar"><i /><i /><i /></div>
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
        <div className="grid g4 stats reveal">
          {stats.map((s) => (
            <div key={s.label} className="stat">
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

        {/* ---------- Tech marquee ---------- */}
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
          <span className="kicker reveal">01 · About</span>
          <h2 className="section-title reveal">
            Infrastructure that <span className="accent">builds itself</span>
          </h2>
          <div className="about">
            <p className="lead reveal" style={delay(100)}>{profile.summary}</p>
            <div className="facts reveal" style={delay(200)}>
              {[
                ['Based in', profile.location],
                ['Availability', 'Full-time from June 2027'],
                ['Mobility', profile.mobility],
                ['Languages', 'English C1 · German B1'],
              ].map(([label, value]) => (
                <div key={label} className="fact">
                  <small>{label}</small>
                  <b>{value}</b>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Skills ---------- */}
        <section id="skills" className="section">
          <span className="kicker reveal">02 · Skills</span>
          <h2 className="section-title reveal">
            What I <span className="accent">work with</span>
          </h2>
          <div className="grid g2-fixed" style={{ marginTop: 34 }}>
            {skills.map((s, i) => (
              <div key={s.group} className="card skill-card reveal" style={accent(i, i * 100)}>
                <h3><span className="num">{num(i)}</span>{s.group}</h3>
                <ul className="chips">
                  {s.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Experience ---------- */}
        <section id="experience" className="section">
          <span className="kicker reveal">03 · Experience</span>
          <h2 className="section-title reveal">
            Where I&apos;ve <span className="accent">shipped</span>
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
                <ul className="bullets" style={{ marginTop: 18 }}>
                  {l.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Projects ---------- */}
        <section id="projects" className="section">
          <span className="kicker reveal">04 · Projects</span>
          <h2 className="section-title reveal">
            Things I&apos;ve <span className="accent">built</span>
          </h2>

          <div className="card featured reveal">
            <div>
              <span className="badge">{featured.status}</span>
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

          <LiveStats />

          <div className="grid g3" style={{ marginTop: 22 }}>
            {projects.map((p, i) => (
              <article key={p.name} className="card project reveal" style={accent(i + 1, i * 100)}>
                <span className="num">{num(i)}</span>
                <h3>{p.name}</h3>
                <span className="period">{p.period}</span>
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
          <span className="kicker reveal">05 · Education</span>
          <h2 className="section-title reveal">
            Always <span className="accent">learning</span>
          </h2>
          <div className="grid g3" style={{ marginTop: 34 }}>
            {education.map((e, i) => (
              <div key={e.degree} className="card edu reveal" style={delay(i * 100)}>
                <h3>{e.degree}</h3>
                <div className="company">{e.school}</div>
                <div className="meta">{e.period}</div>
                {e.detail && <p>{e.detail}</p>}
              </div>
            ))}
            <div className="card reveal" style={delay(200)}>
              <h3>Languages</h3>
              {languages.map((l, i) => (
                <div key={l.name}>
                  <div className="lang"><b>{l.name}</b><span style={{ color: 'var(--muted)' }}>{l.level}</span></div>
                  <div className={`meter m${i + 1}`}>
                    <i style={{ '--w': `${l.percent}%` } as React.CSSProperties} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Contact ---------- */}
        <section id="contact" className="contact reveal">
          <span className="kicker">Contact</span>
          <h2>
            Let&apos;s build something <span className="accent">reliable</span>.
          </h2>
          <p className="lead">
            I&apos;m looking for a full-time DevOps, Platform or Cloud Engineering role from June 2027 — in Germany,
            elsewhere in Europe, or remote.
          </p>
          <div className="cta">
            <a className="btn btn-primary" href={`mailto:${profile.email}`}>{profile.email}</a>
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
