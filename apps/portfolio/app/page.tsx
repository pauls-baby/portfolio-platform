const projects = [
  {
    name: 'Portfolio Platform',
    text: 'Event-driven visitor analytics behind this site: Terraform, Ansible, k3s, Kafka, Spring Boot, OpenTelemetry.',
    link: 'https://github.com/pauls-baby/portfolio-platform',
  },
  {
    name: 'Confluent Secrets Provider fix',
    text: "Fixed IAM-role access in Confluent's AWS Secrets Manager plugin for Kubernetes; released in v1.0.52.",
    link: 'https://github.com/confluentinc/csid-secrets-providers/pull/143',
  },
  {
    name: "Master's thesis: frozen vision models, mice and the Moon",
    text: 'Comparing frozen deep network features for predicting mouse visual-cortex activity and detecting lunar craters. Reproducible PyTorch pipeline with W&B tracking and a containerised results dashboard.',
    link: 'https://github.com/pauls-baby',
  },
];

export default function Home() {
  return (
    <main>
      <header>
        <h1>Pauls Baby</h1>
        <p className="role">DevOps / Platform Engineer · AWS · Kubernetes · CI/CD · Observability</p>
        <p>
          Software engineer moving into DevOps and platform engineering. M.Sc. Automation &amp; Robotics at TU
          Dortmund, graduating June 2027.
        </p>
      </header>
      <section>
        <h2>Projects</h2>
        <ul className="projects">
          {projects.map((p) => (
            <li key={p.name}>
              <a href={p.link}>{p.name}</a>
              <p>{p.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <footer>
        <a href="https://github.com/pauls-baby">GitHub</a>
        {' · '}
        <a href="https://www.linkedin.com/in/pauls-baby-46a39b1a5/">LinkedIn</a>
      </footer>
    </main>
  );
}
