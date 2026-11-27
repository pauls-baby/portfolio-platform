// All website content lives here. Edit this file to update the site.

export const profile = {
  name: 'Pauls Baby',
  firstName: 'Pauls',
  title: 'DevOps / Platform Engineer',
  location: 'Dortmund, Germany',
  availability: 'Available full-time from June 2027',
  mobility: 'Open to relocation & remote',
  email: 'paulsbaby46@gmail.com',
  linkedin: 'https://www.linkedin.com/in/pauls-baby-46a39b1a5/',
  github: 'https://github.com/pauls-baby',
  photo: '/profile.jpg', // file in apps/portfolio/public/
  cvPdf: '', // e.g. '/Pauls-Baby-CV.pdf' (a public copy without phone/address)
  intro:
    'DevOps / Platform Engineer with 3 years at a BillDesk subsidiary in payments. I turn infrastructure into code, pipelines into routine and metrics into answers.',
  summary:
    'Software engineer moving into DevOps and platform engineering. At Hatio Innovations (a BillDesk subsidiary) I spent a year as a full-stack developer, then built CI/CD pipelines, observability (Prometheus, Grafana, Loki, OpenTelemetry, Jaeger) and secrets management (AWS Secrets Manager) for a Kafka microservices platform up to UAT, and led large-scale load testing for a Spring Batch system. I am now completing an M.Sc. in Automation & Robotics at TU Dortmund, and building a fully reproducible platform behind this website.',
};

// Words cycled in the hero: "I build …"
export const typerWords = [
  'CI/CD pipelines',
  'Kubernetes platforms',
  'observability stacks',
  'infrastructure as code',
  'event-driven systems',
];

export const stats = [
  { value: 3, prefix: '', suffix: '+', label: 'years in fintech engineering' },
  { value: 150, prefix: '', suffix: 'M', label: 'records per table load-tested' },
  { value: 90, prefix: '~', suffix: '%', label: 'hosting cost cut on a site I re-platformed' },
  { text: 'v1.0.52', label: "my fix shipped in Confluent's AWS plugin" },
];

const D = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';
export const tech: { name: string; icon: string }[] = [
  { name: 'AWS', icon: `${D}/amazonwebservices/amazonwebservices-original-wordmark.svg` },
  { name: 'Terraform', icon: `${D}/terraform/terraform-original.svg` },
  { name: 'Ansible', icon: `${D}/ansible/ansible-original.svg` },
  { name: 'Docker', icon: `${D}/docker/docker-original.svg` },
  { name: 'Kubernetes', icon: `${D}/kubernetes/kubernetes-original.svg` },
  { name: 'Helm', icon: `${D}/helm/helm-original.svg` },
  { name: 'GitHub Actions', icon: `${D}/githubactions/githubactions-original.svg` },
  { name: 'GitLab CI', icon: `${D}/gitlab/gitlab-original.svg` },
  { name: 'Prometheus', icon: `${D}/prometheus/prometheus-original.svg` },
  { name: 'Grafana', icon: `${D}/grafana/grafana-original.svg` },
  { name: 'Kafka', icon: `${D}/apachekafka/apachekafka-original.svg` },
  { name: 'Java', icon: `${D}/java/java-original.svg` },
  { name: 'Spring Boot', icon: `${D}/spring/spring-original.svg` },
  { name: 'Python', icon: `${D}/python/python-original.svg` },
  { name: 'TypeScript', icon: `${D}/typescript/typescript-original.svg` },
  { name: 'PostgreSQL', icon: `${D}/postgresql/postgresql-original.svg` },
  { name: 'Linux', icon: `${D}/linux/linux-original.svg` },
  { name: 'Next.js', icon: `${D}/nextjs/nextjs-original.svg` },
];

export const skills = [
  { group: 'Cloud & IaC', emoji: '☁️', color: 'var(--c1)', items: ['AWS', 'Terraform', 'Ansible', 'Docker', 'Kubernetes', 'Helm', 'Tyk'] },
  { group: 'CI/CD', emoji: '🚀', color: 'var(--c2)', items: ['Git', 'GitLab CI/CD', 'GitHub Actions'] },
  { group: 'Monitoring & Observability', emoji: '📈', color: 'var(--c3)', items: ['Prometheus', 'Grafana', 'Loki', 'OpenTelemetry', 'Jaeger', 'Fluent Bit'] },
  { group: 'Programming & Data', emoji: '🧩', color: 'var(--c4)', items: ['Java (Spring Boot / Batch)', 'Python', 'TypeScript', 'Kafka', 'Debezium', 'PostgreSQL', 'Linux'] },
];

export const experience = [
  {
    role: 'Software Development Engineer II',
    company: 'Hatio Innovations',
    note: 'BillDesk subsidiary · Payments · Kerala, India',
    period: '08/2021 – 09/2024',
    groups: [
      {
        title: 'Kafka microservices platform (reached UAT)',
        bullets: [
          'Built CI/CD pipelines with GitLab CI for Spring Boot/Kafka microservices across dev, test and UAT environments.',
          "Designed the observability stack (Prometheus, Grafana, Loki, OpenTelemetry, Jaeger) and alerting for the platform's go-live.",
          'Integrated AWS Secrets Manager with IAM-based access for services running on Kubernetes (EKS).',
        ],
      },
      {
        title: 'Spring Batch microservices system',
        bullets: [
          'Led load testing that simulated production traffic over 150M-record tables, setting up the Linux test infrastructure on-premises and tuning server, JVM and database settings.',
        ],
      },
      {
        title: 'Architecture & enablement',
        bullets: [
          'Evaluated API gateways (Tyk, Kong, AWS API Gateway, WSO2, KrakenD) and logging stacks (OpenSearch vs. Loki); my recommendation led to the adoption of Tyk.',
          'Researched Kafka architecture and best practices, and helped developers implement event-driven services.',
        ],
      },
      {
        title: 'Full-stack (2021–2022)',
        bullets: ['Full-stack development with Java (Spring Boot), React and TypeScript for fintech applications.'],
      },
    ],
  },
];

export const featured = {
  name: 'Portfolio Platform',
  status: 'In progress',
  description:
    'The infrastructure behind this website: page views flow through an API gateway and Kafka into PostgreSQL, on a k3s cluster that Terraform and Ansible build from scratch in about 10 minutes. Multi-arch CI/CD with GitHub Actions, OpenTelemetry tracing into Grafana.',
  tags: ['Terraform', 'Ansible', 'k3s', 'Helm', 'GitHub Actions', 'Kafka', 'Spring Boot', 'Grafana'],
  links: [{ label: 'View the code', href: 'https://github.com/pauls-baby/portfolio-platform' }],
};

export const projects = [
  {
    name: 'Confluent Secrets Provider fix',
    emoji: '🔐',
    color: 'var(--c2)',
    period: '2023 · Open source',
    description:
      "Found and fixed a bug blocking IAM-role access in Confluent's AWS Secrets Manager plugin inside Kubernetes, while setting up staging infrastructure. Merged and released in v1.0.52.",
    tags: ['AWS IAM', 'Kubernetes', 'Kafka Connect', 'Java'],
    links: [{ label: 'Pull request', href: 'https://github.com/confluentinc/csid-secrets-providers/pull/143' }],
  },
  {
    name: 'Thesis MLOps pipeline',
    emoji: '🌙',
    color: 'var(--c3)',
    period: '2026 · In progress',
    description:
      'Reproducible experiment workflow for my thesis: Weights & Biases tracking and a containerised results dashboard (Podman + nginx); Hydra config management, CI/CD and automated deployment in progress.',
    tags: ['PyTorch', 'W&B', 'Podman', 'nginx', 'Hydra'],
    links: [] as { label: string; href: string }[],
  },
  {
    name: 'Student council website',
    emoji: '🎓',
    color: 'var(--c4)',
    period: '2025 · TU Dortmund',
    description:
      'Re-platformed the Fachschaft website from a WordPress hosting package to Next.js on Cloudflare Pages with GitHub Actions CI/CD and zero-downtime deploys — about 90% cheaper per year.',
    tags: ['Next.js', 'TypeScript', 'Cloudflare Pages', 'GitHub Actions'],
    links: [] as { label: string; href: string }[],
  },
];

export const leadership = [
  {
    role: 'Head of IT',
    org: 'Fachschaft Automation & Robotics, TU Dortmund',
    period: '07/2025 – 07/2026',
    bullets: [
      'Migrated the student council website from a WordPress hosting package to Next.js (TypeScript) on Cloudflare Pages, cutting yearly costs by ~90% (from ~€100 to ~€9, domain only).',
      'Built the hosting infrastructure and GitHub Actions CI/CD with zero-downtime deploys; the infrastructure is still in use.',
    ],
  },
  {
    role: 'Earlier ML internships',
    org: 'Predmatic AI · Neuroplex AI (remote)',
    period: '01/2021 – 07/2021',
    bullets: [
      'Time-series demand forecasting with TensorFlow (1D CNN, GRU, LSTM).',
      'CNN transfer learning (VGGNet, PyTorch) for real-time CCTV video analysis.',
    ],
  },
];

export const education = [
  {
    degree: 'M.Sc. Automation & Robotics',
    school: 'TU Dortmund University',
    period: '10/2024 – 06/2027 (expected)',
    emoji: '🤖',
    detail:
      'Thesis: linking mouse visual-cortex recordings (Allen Brain Observatory) to lunar crater detection (DeepMoon, LROC imagery) through frozen deep network features.',
  },
  {
    degree: 'B.Tech Computer Science Engineering',
    school: 'APJ Abdul Kalam Technological University, India',
    period: '08/2017 – 07/2021 · 94%',
    emoji: '💻',
    detail: '',
  },
];

export const languages = [
  { name: 'English', level: 'C1 · fluent professional', percent: 90 },
  { name: 'German', level: 'B1', percent: 55 },
];
