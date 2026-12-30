export type SectionId = 'projects' | 'experience' | 'skills' | 'contact';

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
  stack: string[];
  highlights: string[];
  problem: string;
  approach: string;
  outcome: string;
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
  note: string;
  items: string[];
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

export const PROFILE = {
  firstName: 'ARYAN',
  lastName: 'SINGH',
  fullName: 'Aryan Singh',
  role: 'AI & Backend Engineer',
  statement:
    'I build AI voice agents that pick up real calls, music bots with zero lag, and multi-agent tools that hold up outside a demo.',
  education: {
    school: 'Vellore Institute of Technology',
    degree: 'B.Tech in Computer Science',
    year: '2026',
    cgpa: '8.46',
  },
  availability: 'Open to AI & Backend Roles',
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
    category: 'Live Voice · Phone & Browser',
    tagline:
      'A support agent you can actually call on the phone, talk to in the browser, or message over chat.',
    stack: ['Python', 'FastAPI', 'LangGraph', 'Twilio', 'WebSockets'],
    highlights: [
      'Wired up live two-way audio over Twilio Media Streams, FastAPI WebSockets, Whisper, and OpenAI TTS so callers can interrupt and talk naturally.',
      'Built a LangGraph agent with session memory and tool calls that checks orders, answers policy questions, books callbacks, and hands off to a human when needed.',
    ],
    problem:
      'Most support bots break the second a customer switches channels or asks a real follow-up question about their order.',
    approach:
      'I connected live phone audio (Twilio), browser voice, and text chat to one FastAPI backend and a LangGraph agent that keeps track of each session and calls real support tools.',
    outcome:
      'Handles live phone calls, browser voice, and chat end-to-end across 4 automated support flows, with clean escalation to a human agent.',
    metric: 'Phone · Browser · Chat',
    githubUrl: 'https://github.com/reachforaryan/Voice-AI-Customer-Agent',
  },
  {
    id: 'discord-music',
    title: 'Discord Music Agent',
    year: '2025',
    category: 'Conversational Audio · TypeScript',
    tagline:
      'A Discord music bot you can talk to like a friend — ask for a vibe, build playlists together, and play tracks with zero lag.',
    stack: ['TypeScript', 'Node.js', 'Gemini', 'Discord.js'],
    highlights: [
      'Gave every Discord server its own isolated Gemini assistant so members can ask for songs in plain English, draft playlists, and tweak the queue mid-session.',
      'Streams YouTube Music, Spotify, and Apple Music with direct WebM/Opus passthrough and track prefetching for instant, gapless playback.',
    ],
    problem:
      'Classic Discord music bots rely on clunky slash commands and waste CPU re-encoding audio, causing noticeable gaps between songs.',
    approach:
      'I built per-server Gemini agents in TypeScript/Discord.js for natural-language requests, paired with direct Opus audio passthrough and look-ahead track prefetching.',
    outcome:
      'Works across YouTube Music, Spotify, and Apple Music with zero transcoding overhead and gapless transitions between tracks.',
    metric: '3 Platforms · Gapless Audio',
    githubUrl: 'https://github.com/reachforaryan/Discord-music-agent',
  },
  {
    id: 'multiagent-youtube',
    title: 'Multiagent YouTube',
    year: '2025',
    category: 'Automated Video Pipeline',
    tagline:
      'Give it one topic and a team of agents writes, fact-checks, voices, subtitles, and edits a full YouTube Short.',
    stack: ['Python', 'LangGraph', 'OpenAI', 'ElevenLabs', 'MoviePy'],
    highlights: [
      'Chained OpenAI, ElevenLabs, MoviePy, and FFmpeg inside LangGraph to handle scripting, visuals, voiceover, thumbnails, and SEO from a single prompt.',
      'Added a DuckDuckGo fact-checking pass during script review plus local Whisper subtitles so the final video is accurate and ready to upload.',
    ],
    problem:
      'Making short-form videos by hand means bouncing between five tools for research, scriptwriting, voiceover, captions, and editing.',
    approach:
      'I split the workflow into focused LangGraph agents — writing, web fact-checking with DuckDuckGo, ElevenLabs voiceover, local Whisper captions, and FFmpeg assembly.',
    outcome:
      'Turns a single topic into a fact-checked, voiced, subtitled 9:16 Short with zero manual editing.',
    metric: '1 Topic → Ready-to-Post Short',
    githubUrl: 'https://github.com/reachforaryan/multiagent-youtube',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'beans-2026',
    company: 'Beans.AI',
    role: 'AI Intern (Returning)',
    period: 'Jan 2026 — Jun 2026',
    highlights: [
      'Built a LangChain + ChromaDB search pipeline over 1,500+ delivery notes, gate manuals, and property FAQs so drivers and ops teams get answers fast.',
      'Benchmarked 3 open-source LLMs on a 200-query eval set I put together, pushing retrieval relevance to 85% and cutting unsupported answers by 20%.',
    ],
    tags: ['LangChain', 'ChromaDB', 'LLM Evals', 'Open-Source Models'],
  },
  {
    id: 'beans-2025',
    company: 'Beans.AI',
    role: 'AI Intern',
    period: 'May 2025 — Jul 2025',
    highlights: [
      'Built a LangGraph multi-agent setup for geospatial checks that cut manual verification work by 60%.',
      'Shipped a Milvus-backed RAG pipeline hitting 88% answer accuracy, alongside a state-machine router for urban delivery workflows.',
    ],
    tags: ['LangGraph', 'Milvus', 'Agentic RAG', 'Routing Engines'],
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
    category: 'AI Agents & RAG',
    note: 'What I spend most of my time building and evaluating.',
    items: ['LangGraph', 'LangChain', 'Agentic RAG', 'Prompt Engineering', 'Image Generation Pipelines'],
  },
  {
    category: 'Models & Voice',
    note: 'Real-time speech, LLMs, and local open-source evals.',
    items: ['PyTorch', 'OpenAI', 'Gemini', 'Whisper', 'ElevenLabs'],
  },
  {
    category: 'Backend & Real-Time',
    note: 'Low-latency APIs, WebSockets, phone streams, and bots.',
    items: ['FastAPI', 'Node.js', 'WebSockets', 'REST APIs', 'Twilio', 'Discord.js'],
  },
  {
    category: 'Languages',
    note: 'Daily drivers for AI backends and interactive frontends.',
    items: ['Python', 'TypeScript', 'JavaScript', 'SQL'],
  },
  {
    category: 'Databases & Vectors',
    note: 'Semantic search, vector indexing, and relational stores.',
    items: ['ChromaDB', 'Milvus', 'PostgreSQL', 'Redis'],
  },
  {
    category: 'Cloud & Shipping',
    note: 'Containers, media pipelines, and production deploys.',
    items: ['OCI', 'AWS', 'GCP', 'Docker', 'Git', 'Linux', 'GitHub Actions', 'FFmpeg'],
  },
];
