export type SectionId = 'about' | 'projects' | 'experience' | 'skills' | 'contact';

export interface NavItem {
  id: SectionId;
  label: string;
}

export interface ProjectItem {
  id: 'voice-ai' | 'discord-music' | 'multiagent-youtube';
  title: string;
  year: string;
  category: string;
  tagline: string;
  signalNote: string;
  stack: string[];
  highlights: string[];
  metric: string;
  githubUrl: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  highlights: string[];
  tags: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

export const PROFILE = {
  firstName: 'ARYAN',
  lastName: 'SINGH',
  fullName: 'Aryan Singh',
  role: 'AI & Multi-Agent Systems Engineer',
  statement:
    'Building real-time voice agents, stateful LangGraph orchestration, and autonomous multi-agent software.',
  extendedBio:
    'Computer Science undergraduate at Vellore Institute of Technology (Class of 2026, CGPA 8.46) and two-time Artificial Intelligence Intern at Beans.AI. My work focuses on retrieval-augmented intelligence, low-latency voice interfaces, and resilient multi-agent workflows.',
  education: {
    school: 'Vellore Institute of Technology',
    degree: 'B.Tech in Computer Science',
    year: '2026',
    cgpa: '8.46',
  },
  availability: 'Available for AI Engineering Roles',
  email: 'reachforaryan@gmail.com',
  phone: '+91 88262 81309',
  githubUrl: 'https://github.com/reachforaryan',
  linkedinUrl: 'https://linkedin.com/in/reachforaryan',
  resumeUrl: '/AryanSinghAI.pdf',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'voice-ai',
    title: 'Voice AI Customer Agent',
    year: '2026',
    category: 'Bidirectional Voice · Stateful LangGraph',
    tagline: 'Real-time voice and chat support across phone, browser, and text with per-session memory.',
    signalNote: 'move cursor across the 3 live voice channels!',
    stack: ['Python', 'FastAPI', 'LangGraph', 'Twilio', 'WebSockets'],
    highlights: [
      'Engineered a bidirectional voice pipeline (Twilio Media Streams, FastAPI WebSockets, Whisper, OpenAI TTS) supporting live phone calls, browser voice, and text chat.',
      'Built a stateful LangGraph agent with MemorySaver and OpenAI tool calling, automating order lookups, policy Q&A, callbacks, and human escalation.',
    ],
    metric: '3 Channels · 4 Automated Workflows',
    githubUrl: 'https://github.com/reachforaryan',
  },
  {
    id: 'discord-music',
    title: 'Discord Music Agent',
    year: '2025',
    category: 'Conversational Audio · TypeScript',
    tagline: 'Isolated per-server Gemini agents with gapless multi-platform WebM/Opus audio passthrough.',
    signalNote: '3 music platforms · bit-exact passthrough!',
    stack: ['TypeScript', 'Node.js', 'Gemini', 'Discord.js'],
    highlights: [
      'Built isolated per-server Gemini agents in TypeScript and Discord.js for natural-language track discovery, interactive playlist drafting, and AI-assisted queue refinement.',
      'Integrated YouTube Music, Spotify, and Apple Music with bit-exact WebM/Opus passthrough and track prefetching for gapless transitions with zero transcoding overhead.',
    ],
    metric: '3 Music Platforms · Zero Transcoding',
    githubUrl: 'https://github.com/reachforaryan',
  },
  {
    id: 'multiagent-youtube',
    title: 'Multiagent YouTube',
    year: '2025',
    category: 'Autonomous Media Pipeline',
    tagline: 'Single-topic to complete short-form video via coordinated scripting, voicing, and assembly agents.',
    signalNote: 'scrub left to right through all 4 pipeline stages!',
    stack: ['Python', 'LangGraph', 'OpenAI', 'ElevenLabs', 'MoviePy'],
    highlights: [
      'Built a LangGraph Shorts pipeline (OpenAI, ElevenLabs, MoviePy, FFmpeg) converting a single topic into a complete video across scripting, scene/thumbnail generation, voiceover, and SEO.',
      'Integrated DuckDuckGo fact-checking during script review alongside local Whisper subtitles and automated video assembly, eliminating manual scripting, voicing, and editing steps.',
    ],
    metric: 'End-to-End Automated Shorts Pipeline',
    githubUrl: 'https://github.com/reachforaryan',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'beans-2026',
    company: 'Beans.AI',
    role: 'Artificial Intelligence Intern',
    period: 'Jan 2026 — Jun 2026',
    highlights: [
      'Built a LangChain + ChromaDB RAG pipeline indexing 1,500+ documents across delivery notes, gate manuals, and property FAQs for semantic retrieval.',
      'Evaluated 3 open-source models on a 200-query test set, achieving 85% retrieval relevance and a 20% reduction in unsupported responses through prompt and retrieval refinement.',
    ],
    tags: ['LangChain', 'ChromaDB', 'RAG Evaluation', 'Open-Source LLMs'],
  },
  {
    id: 'beans-2025',
    company: 'Beans.AI',
    role: 'Artificial Intelligence Intern',
    period: 'May 2025 — Jul 2025',
    highlights: [
      'Developed a LangGraph multi-agent framework for geospatial workflows, reducing manual verification overhead by 60%.',
      'Built a Milvus-based Agentic RAG pipeline achieving 88% response accuracy and implemented an RL-inspired state-machine routing engine for urban delivery workflows.',
    ],
    tags: ['LangGraph', 'Milvus', 'Agentic RAG', 'State-Machine Routing'],
  },
];

export const CERTIFICATIONS = [
  {
    name: 'PyTorch Certified Associate',
    validity: 'Valid until Nov 2028',
  },
  {
    name: 'Oracle Cloud Infrastructure Generative AI Professional',
    validity: 'Valid until Aug 2027',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Generative AI',
    items: ['LangGraph', 'LangChain', 'Agentic RAG', 'Prompt Engineering', 'Image Generation Pipelines'],
  },
  {
    category: 'AI / ML & Models',
    items: ['PyTorch', 'OpenAI', 'Gemini', 'Whisper', 'ElevenLabs'],
  },
  {
    category: 'Backend',
    items: ['FastAPI', 'Node.js', 'WebSockets', 'REST APIs', 'Twilio', 'Discord.js'],
  },
  {
    category: 'Languages',
    items: ['Python', 'TypeScript', 'JavaScript', 'SQL'],
  },
  {
    category: 'Databases',
    items: ['ChromaDB', 'Milvus', 'PostgreSQL', 'Redis'],
  },
  {
    category: 'Cloud & Tools',
    items: ['OCI', 'AWS', 'GCP', 'Docker', 'Git', 'Linux', 'GitHub Actions', 'FFmpeg'],
  },
];
