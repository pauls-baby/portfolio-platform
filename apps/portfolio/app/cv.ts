// All website content lives here. Edit this file to update the site.

export const profile = {
  name: 'Pauls Baby',
  firstName: 'Pauls',
  title: 'DevOps / Platform Engineer',
  location: 'Dortmund, Germany',
  availability: 'Available full-time from May 2027',
  mobility: 'Open to relocation & remote',
  email: 'paulsbaby2418@gmail.com',
  linkedin: 'https://www.linkedin.com/in/pauls-baby/',
  github: 'https://github.com/pauls-baby',
  photo: '/profile.jpg', // file in apps/portfolio/public/
  cvPdf: '', // e.g. '/Pauls-Baby-CV.pdf' (a public copy without phone/address)
  intro:
    'Three years of engineering at a BillDesk subsidiary in payments, most of it on CI/CD, observability and cloud infrastructure. I turn infrastructure into code, pipelines into routine and metrics into answers.',
  summary:
    'Software engineer moving into DevOps and platform engineering. At Hatio Innovations (a BillDesk subsidiary) I spent about a year as a full-stack developer, then worked on AWS: CI/CD pipelines, Helm deployments to Kubernetes (EKS), observability and secrets management for a 40+ service Kafka platform up to UAT, plus large-scale load testing of a Spring Batch system. I am completing an M.Sc. in Automation & Robotics at TU Dortmund (graduating April 2027) and building a fully reproducible platform behind this website.',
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

// Logos are self-hosted in public/icons/ (downloaded once with scripts/fetch-icons.sh)
const I = '/icons';
export const tech: { name: string; icon: string }[] = [
  { name: 'AWS', icon: `${I}/aws.svg` },
  { name: 'Terraform', icon: `${I}/terraform.svg` },
  { name: 'Ansible', icon: `${I}/ansible.svg` },
  { name: 'Docker', icon: `${I}/docker.svg` },
  { name: 'Kubernetes', icon: `${I}/kubernetes.svg` },
  { name: 'Helm', icon: `${I}/helm.svg` },
  { name: 'GitHub Actions', icon: `${I}/githubactions.svg` },
  { name: 'GitLab CI/CD', icon: `${I}/gitlab.svg` },
  { name: 'Prometheus', icon: `${I}/prometheus.svg` },
  { name: 'Grafana', icon: `${I}/grafana.svg` },
  { name: 'Kafka', icon: `${I}/kafka.svg` },
  { name: 'Java', icon: `${I}/java.svg` },
  { name: 'Spring Boot', icon: `${I}/spring.svg` },
  { name: 'Python', icon: `${I}/python.svg` },
  { name: 'PyTorch', icon: `${I}/pytorch.svg` },
  { name: 'TypeScript', icon: `${I}/typescript.svg` },
  { name: 'PostgreSQL', icon: `${I}/postgresql.svg` },
  { name: 'Linux', icon: `${I}/linux.svg` },
  { name: 'Next.js', icon: `${I}/nextjs.svg` },
];
export const skills = [
  { group: 'Cloud & Infrastructure', emoji: '☁️', color: 'var(--c1)', items: ['Linux', 'AWS (EKS)', 'Azure', 'Terraform', 'Ansible', 'Docker', 'Kubernetes', 'Helm', 'Tyk'] },
  { group: 'CI/CD', emoji: '🚀', color: 'var(--c2)', items: ['Git', 'GitLab CI/CD', 'GitHub Actions'] },
  { group: 'Monitoring & Observability', emoji: '📈', color: 'var(--c3)', items: ['Prometheus', 'Grafana', 'OpenTelemetry', 'Jaeger', 'Loki'] },
  { group: 'Programming & Data', emoji: '🧩', color: 'var(--c4)', items: ['Java (Spring Boot / Batch)', 'Python', 'Bash', 'PyTorch', 'TypeScript', 'Kafka', 'Debezium', 'PostgreSQL'] },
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
          'One of a 4-person DevOps team supporting ~60 developers. Built GitLab CI/CD pipelines, Docker builds and Helm charts deploying 40+ Spring Boot/Kafka microservices to Kubernetes (EKS) across dev, test and UAT.',
          'Designed the observability stack and alerting (Amazon Managed Prometheus, Grafana, Loki, OpenTelemetry, Jaeger): managed backends, with self-hosted collection agents on EKS.',
          'Configured the EKS clusters (node groups, namespaces, IAM roles for service accounts) and integrated AWS Secrets Manager with RBAC.',
          'Tackled message loss and duplicates with retry and dead-letter topics, idempotent producers and consumers, and partition/replication settings.',
        ],
      },
      {
        title: 'Spring Batch microservices system',
        bullets: [
          'Conducted load testing that simulated production traffic over 150M-record tables, provisioning on-premises Linux test infrastructure, database and monitoring setup; identified bottlenecks and tuned JVM and database settings.',
        ],
      },
      {
        title: 'Architecture & enablement',
        bullets: [
          'Evaluated API gateway and logging solutions (Tyk, Kong, AWS API Gateway, WSO2, KrakenD; OpenSearch vs. Loki), built a full-feature Tyk proof of concept and demoed it to engineering leadership. Tyk and Loki were adopted.',
          'Documented my DevOps work in the company wiki as a reference for developers and architects.',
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
  status: 'Live',
  description:
    'The infrastructure behind this website: page views pass a Tyk API gateway, flow through Kafka and are stored in PostgreSQL by three Spring Boot services on Kubernetes (Strimzi, CloudNativePG, Helm). It runs on k3s on an Azure ARM VM, provisioned with Terraform and configured with Ansible, with HTTPS from cert-manager. Every request is traced end to end with OpenTelemetry, with traces and metrics in Grafana Cloud (Tempo, Prometheus) and the dashboard kept as code; CI tests against real containers and builds multi-arch images. Still growing: alerting, image scanning and MLOps are among the next additions.',
  tags: ['Kubernetes', 'Helm', 'Kafka', 'Spring Boot', 'Tyk', 'OpenTelemetry', 'Grafana', 'Prometheus', 'GitHub Actions', 'Terraform', 'Ansible'],
  links: [{ label: 'View the code', href: 'https://github.com/pauls-baby/portfolio-platform' }],
};

export const projects = [
  {
    name: 'Confluent Secrets Provider fix',
    emoji: '🔐',
    color: 'var(--c2)',
    period: '01/2023 · Open source',
    description:
      "Fixed an issue with IAM-role access in Confluent's csid-secrets-provider-aws plugin for Kubernetes environments, found while setting up staging infrastructure. Merged and released in v1.0.52.",
    tags: ['AWS IAM', 'Kubernetes', 'Kafka Connect', 'Java'],
    links: [{ label: 'Pull request', href: 'https://github.com/confluentinc/csid-secrets-providers/pull/143' }],
  },
  {
    name: 'Thesis MLOps pipeline',
    emoji: '🌙',
    color: 'var(--c3)',
    period: '2026 – present',
    description:
      'Reproducible PyTorch experiment workflow in Python with W&B tracking, plus a containerised results and dataset dashboard (Podman, nginx). Hydra config management, CI/CD and automated deployment are in progress.',
    tags: ['Python', 'PyTorch', 'W&B', 'Podman', 'nginx', 'Hydra'],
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
    period: '10/2024 – 04/2027 (expected)',
    emoji: '🤖',
    detail:
      'Thesis: linking mouse visual-cortex recordings (Allen Brain Observatory dataset) to lunar crater detection (DeepMoon, LROC imagery) through frozen deep neural network features.',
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
