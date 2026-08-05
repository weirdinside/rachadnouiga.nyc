export type Bullet = {
  text: string
  sub?: string[]
}

export type Role = {
  title: string
  org: string
  period: string
  location?: string
  bullets: Bullet[]
}

export const profile = {
  name: 'Rachad Nouiga',
  role: 'Software Engineer',
  site: 'rachadnouiga.nyc',
  email: 'rachadnouiga@gmail.com',
  base: 'New York, NY',
  blurb:
    'Systems and infrastructure engineer. Five years inside Azure Compute making general-purpose VMs faster, cheaper, and better understood — now building encryption, vision, and data pipelines for a robotics startup, plus a handful of things for the city I live in.',
}

export const experience: Role[] = [
  {
    title: 'Member of Technical Staff — Freelance',
    org: 'Robotics Startup',
    period: 'Jun 2026 — Jul 2026',
    bullets: [
      {
        text: 'Built E2E encryption for secure data transfer from the client ingress point — embedded in QR codes — into internal pipelines and blob storage, using AWS Nitro Enclave and KMS with a key-rotation methodology fitted into the existing architecture.',
      },
      {
        text: 'Built an internal on-call and triage system on PagerDuty for service monitoring across independently managed data pipelines, actively triaging the underlying hardware resources and driving recovery schemes.',
      },
      {
        text: 'Built a computer-vision data processing pipeline on the existing architecture using Temporal, OpenCV, and the internal API, with GPU capacity on RunPod and other providers.',
      },
      {
        text: 'Developed and hardened the prod-versus-dev development cycle and CI/CD pipelines.',
      },
    ],
  },
  {
    title: 'Software Engineer, Azure Compute',
    org: 'Microsoft',
    period: 'Feb 2021 — May 2025',
    bullets: [
      {
        text: 'Led program execution for AMD-based hardware within general-purpose compute VM offerings (v4–v6, Bv2), holding performance consistent across generations and in line with vendor SLAs and platform guarantees.',
      },
      {
        text: 'Performed system-level performance characterization and optimization of VM sizes with industry-standard benchmark frameworks (SPECCPU, CoreMark, LMbench, WRF), validating compute, memory, disk, and network behavior across heterogeneous hardware — roughly 10% better deployment config and turnaround.',
        sub: [
          'Implemented an automated benchmarking profile and diagnostics suite to streamline hardware bring-up, lab validation, and regression testing for new VM platform generations using component-level isolation and low-level diagnostics.',
        ],
      },
      {
        text: 'Resolved cross-stack performance issues spanning hypervisor, guest OS, networking, hardware, and distributed systems; partnered across infrastructure, networking, and platform teams to ship fixes.',
        sub: [
          'Mitigated high-severity performance and network incidents through log analysis, telemetry capture, and cross-region collaboration; drove root cause analysis and escalation across global engineering teams, preventing revenue loss against SLAs of up to 5% contractual obligation.',
          'Advised on platform and VM design trade-offs — guest OS configuration, CPU/memory overhead allocation, NUMA considerations, network throttling — for both standardized and customer-specific workloads.',
        ],
      },
      {
        text: 'Designed a data aggregation framework capturing VM resource utilization (CPU, memory, disk behavior, network throughput) across general-purpose offerings, enabling continuous telemetry-driven insight.',
        sub: [
          'Drove data pipelines that increased metrics collection and granularity for deeper analysis of customer hardware utilization using clustering and classification algorithms — ~15% greater coverage and depth.',
          'Correlated aggregated utilization data into a classification model of VM behavior that shaped sizing strategy and hardware configuration decisions, contributing ~2.5% COGS reduction through improved resource packing and allocation efficiency.',
          'Created customized VM offerings for specialized and generalized workloads, driving usage behavior change and customer satisfaction — 5–6% ARR capture for compute offerings.',
        ],
      },
      {
        text: 'Evaluated experimental hardware and VM configurations through structured benchmarking and diagnostics, giving data-driven recommendations for production adoption.',
        sub: [
          'Debugged virtualization issues throughout the stack and delivered a customized Linux build for a specialized customer use case, via kernel and functionality modification.',
        ],
      },
    ],
  },
  {
    title: 'Software Engineering Intern',
    org: 'Microsoft',
    period: 'Summer 2020',
    bullets: [
      {
        text: 'Implemented YCSB and brought up MongoDB, Cassandra, and Memcached on the Bolt framework used for VM orchestration and mass benchmarking of general-purpose compute on Azure.',
      },
      {
        text: 'Implemented MLPerf on Bolt to benchmark deep learning and NLP workloads on general-purpose compute at scale.',
      },
    ],
  },
  {
    title: 'Research Intern',
    org: 'Qualcomm',
    period: 'Summer 2019',
    bullets: [
      {
        text: 'Researched sensor fusion methods for generating better position pose data from the IMU sensors on a VR headset.',
      },
      {
        text: 'Implemented a Kalman filter and related Bayesian filters to measure accuracy improvement over naive sensor averaging (Python).',
      },
      {
        text: 'Tested a Markov chain approach to predictive analysis on sensor data to remedy on-device feedback delay and output inaccuracy (Python).',
      },
    ],
  },
  {
    title: 'Software Engineering Intern',
    org: 'Qualcomm',
    period: 'Summer 2018',
    bullets: [
      {
        text: 'Created post-processing software against a log analysis framework, parsing diagnostic information from 5G chipset functional test logs for diagnostics automation and system analysis (Python).',
      },
      {
        text: 'Implemented a script system that extracted tabular chipset data — frequency ranges, modulation schemes — into a database, updated against 5G conformance specification releases (Python/SQL).',
      },
    ],
  },
]

export type Project = {
  name: string
  period: string
  description: string
  stack: string[]
  status: 'live' | 'building' | 'shipped'
}

export const projects: Project[] = [
  {
    name: 'outwithfriends',
    period: 'Jan 2026 —',
    status: 'building',
    description:
      'An end-to-end mobile platform for planning a night out, alone or as a group. Unified recommendation and asynchronous decision making, so nobody has to run the group chat. Migrating the MVP to native iOS.',
    stack: ['React Native', 'FastAPI', 'Redis', 'Ollama', 'Supabase', 'Swift'],
  },
  {
    name: 'remote.nyc',
    period: 'Oct 2025 —',
    status: 'live',
    description:
      'Aggregates the best places to work outside your home across NYC, filtered on the parameters that actually matter. Uses qwen2.5:8B through Ollama to parse venue data for discovery.',
    stack: ['React', 'Ollama', 'FastAPI', 'Supabase'],
  },
  {
    name: 'Transit Board',
    period: 'Dec 2025 — Apr 2026',
    status: 'shipped',
    description:
      'A Raspberry Pi 4B real-time transit board for my local bus and train lines on MTA real-time data, paired with a home photo repository scrolling through memories — plus a panel for markets and news. Housed in a hand-built wooden frame around a portable display.',
    stack: ['Rust', 'Python', 'C', 'MTA GTFS-RT'],
  },
  {
    name: 'community',
    period: 'Apr 2026 —',
    status: 'building',
    description:
      'A platform for specializing community and commercial real estate space using historical analysis, open city data, and 3D modeling — to diversify business offerings and help more small businesses open and stay open in NYC.',
    stack: ['Python', 'FastAPI', 'Pandas', 'Ollama'],
  },
  {
    name: 'rachadnouiga.nyc',
    period: 'Now',
    status: 'live',
    description:
      'This site. A better place to show the hobbies and the personal work — hopefully up by the time you read this.',
    stack: ['React', 'Three.js', 'R3F', 'GLSL'],
  },
]

export type Hobby = {
  name: string
  period: string
  description: string
  tags: string[]
  /** set when the hobby has a page of its own — renders the card as a link */
  to?: string
}

export const hobbies: Hobby[] = [
  {
    name: 'travel',
    period: 'Ongoing',
    to: '/travel',
    description:
      'Countries traced onto the globe, grouped by trip and coloured by what the place actually meant — lived in, family, visited, or just passed through.',
    tags: ['Maps', 'Globe', 'Open the map →'],
  },
  {
    name: 'language learning',
    period: 'Ongoing',
    description:
      'Arabic to keep up with family, French because half the paperwork of Morocco is in it, and a slow attempt at Vietnamese that is going about as well as expected.',
    tags: ['Arabic', 'French', 'Vietnamese'],
  },
  {
    name: 'cooking & baking',
    period: 'Ongoing',
    description:
      'Mostly North African home cooking, plus bread — the kind of hobby where the feedback loop is short and the failures are still edible.',
    tags: ['Bread', 'Tagine', 'Fermentation'],
  },
  {
    name: 'gardening',
    period: 'Ongoing',
    description:
      'Container gardening at New York scale: herbs, chillies, and whatever tolerates a fire escape. An exercise in patience and in reading light.',
    tags: ['Herbs', 'Chillies', 'Containers'],
  },
  {
    name: 'film',
    period: 'Ongoing',
    description:
      'Working through the canon slowly and badly out of order, with a heavy bias toward the seventies and anything shot on location. Repertory houses over streaming whenever the calendar allows.',
    tags: ['Repertory', 'Seventies', 'World cinema'],
  },
]

export const skillGroups: { label: string; items: string[] }[] = [
  {
    label: 'Languages',
    items: [
      'C',
      'C++',
      'Python',
      'Rust',
      'Go',
      'Swift',
      'JavaScript',
      'SQL',
      'Bash',
      'MATLAB',
      'ARM Assembly',
      'HTML/CSS',
    ],
  },
  {
    label: 'Systems',
    items: [
      'Linux/Unix',
      'Distributed Systems',
      'Microservice Architecture',
      'System Design',
      'Middleware',
      'Embedded Systems',
      'Microcontrollers',
      'Docker',
    ],
  },
  {
    label: 'Platform & Cloud',
    items: [
      'Azure',
      'AWS',
      'Temporal',
      'RunPod',
      'CloudFlare',
      'Render',
      'Supabase',
      'Git',
      'RESTful Architecture',
    ],
  },
  {
    label: 'Data & Storage',
    items: ['PostgreSQL', 'MongoDB', 'Redis', 'PowerBI', 'GIS', 'Statistical Analysis'],
  },
  {
    label: 'ML & Vision',
    items: [
      'Machine Learning',
      'LLM',
      'RAG',
      'Ollama',
      'Computer Vision',
      'OCR Frameworks',
    ],
  },
  {
    label: 'Application',
    items: [
      'React',
      'React Native',
      'Expo',
      'Node.js',
      'FastAPI',
      'Django',
      'Three.js',
    ],
  },
]

export const education = {
  school: 'Purdue University',
  degree: 'B.S. Computer Engineering',
  period: 'Fall 2020',
  location: 'West Lafayette, IN',
  notes: [
    'Computer engineering fundamentals: architecture, embedded systems, signals, and the low-level habits that later made hypervisor and kernel debugging feel familiar.',
    'Interned through school at Qualcomm and Microsoft, moving from 5G chipset diagnostics to large-scale VM benchmarking.',
  ],
}
