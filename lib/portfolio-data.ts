export interface SocialLink {
  label: string;
  href: string;
  handle: string;
  kind: "github" | "linkedin" | "x" | "email" | "cal";
}

export interface ProjectItem {
  slug: string;
  title: string;
  category: "extension" | "fullstack";
  badge: string;
  tagline: string;
  description: string;
  highlights: string[];
  techStack: string[];
  liveUrl: string;
  sourceUrl?: string;
  storeUrl?: string;
  featured: boolean;
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: {
    label: string;
    detail: string;
  }[];
  techStack: string[];
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export const PERSONAL_INFO = {
  name: "Prem Veer Singh",
  handle: "~/prem",
  role: "Full-Stack Software Developer",
  experienceYears: "3 Years Experience",
  location: "Delhi, India",
  email: "premveersingh.work@gmail.com",
  phone: "+91 98105 69240",
  calLink: "https://cal.com/premveer-singh-fbm9we/15min",
  headline:
    "Full-Stack Software Developer with 3 years of experience architecting scalable web apps, browser extensions, and reliable backend APIs.",
  bio: "I build end-to-end products across React, Next.js, TypeScript, Node.js, and Express.js with PostgreSQL, MongoDB, and MySQL—from modernizing legacy systems and tuning database performance to shipping local-first Chrome extensions.",
  availability: "Open to impactful engineering roles & collaborations",
};

export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: "Book a call",
    href: "https://cal.com/premveer-singh-fbm9we/15min",
    handle: "cal.com/premveer-singh-fbm9we/15min",
    kind: "cal",
  },
  {
    label: "Email",
    href: "mailto:premveersingh.work@gmail.com",
    handle: "premveersingh.work@gmail.com",
    kind: "email",
  },
  {
    label: "GitHub",
    href: "https://github.com/PremveerSingh195",
    handle: "github.com/PremveerSingh195",
    kind: "github",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/premveer-singh-b6766017a/",
    handle: "in/premveer-singh-b6766017a",
    kind: "linkedin",
  },
  {
    label: "X",
    href: "https://x.com/Premveer007",
    handle: "@Premveer007",
    kind: "x",
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    company: "Callsmaster Service LLP",
    role: "Full-Stack Developer",
    period: "Dec 2023 – Present",
    location: "India",
    summary:
      "Architecting, modernizing, and maintaining production full-stack web applications across TypeScript, React, Next.js, Node.js, and relational/NoSQL databases.",
    highlights: [
      {
        label: "End-to-End Application Development",
        detail:
          "Designed, built, and maintained multiple dynamic full-stack web applications using React.js, Next.js, TypeScript, Node.js, and Express.js with PostgreSQL, MongoDB, and SQL.",
      },
      {
        label: "Frontend Architecture & State Management",
        detail:
          "Developed responsive, user-focused interfaces with Tailwind CSS, managing client/server state, forms, and schema validation with Redux, React Query, React Hook Form, and Zod.",
      },
      {
        label: "Backend & RESTful APIs",
        detail:
          "Implemented modular RESTful APIs and backend services to power core application workflows with clean code structure and long-term maintainability.",
      },
      {
        label: "Legacy Modernization & Reliability",
        detail:
          "Modernized legacy systems, diagnosed root causes of production defects, and refactored existing modules to improve scalability, stability, and feature delivery.",
      },
      {
        label: "Performance & Database Optimization",
        detail:
          "Tuned application logic and SQL/NoSQL database queries across PostgreSQL and MongoDB to improve responsiveness and overall product performance.",
      },
    ],
    techStack: [
      "React.js",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "PostgreSQL",
      "MongoDB",
      "Tailwind CSS",
      "Redux",
      "React Query",
      "Zod",
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: "auzaar-pro",
    title: "Auzaar Pro",
    category: "extension",
    badge: "Chrome Extension · 47 Tools",
    tagline: "All-in-one developer & browser toolbox inside an isolated Shadow DOM.",
    description:
      "Modular browser developer and productivity toolbar bundling 47 local utilities—developer inspectors, SEO & accessibility audits, web scrapers, a BYOK multi-provider AI sidebar, and a flagship Screenshot Studio with annotation and social framing.",
    highlights: [
      "Encapsulated in an isolated Shadow DOM with React 19, TypeScript, and Vite so styles never leak into host pages.",
      "Flagship Screenshot Studio with 4 capture modes (viewport, region, scroll-and-stitch with sticky-header handling, DOM element picker), privacy mosaic blur, and social beautify frames.",
      "Global ⌘K command palette, pinnable tools, and BYOK AI assistant supporting Gemini, Claude, OpenAI, Groq, DeepSeek, Mistral, OpenRouter, and Ollama.",
    ],
    techStack: [
      "React 19",
      "TypeScript",
      "Vite",
      "Chrome MV3",
      "Shadow DOM",
      "Tailwind CSS",
    ],
    liveUrl: "https://auzaar.pro",
    sourceUrl: "https://github.com/PremveerSingh195/auzaarpro-extension",
    storeUrl:
      "https://chromewebstore.google.com/detail/cpnoklbdnhaefkmiilokjpggcdofnmho",
    featured: true,
  },
  {
    slug: "recordkar",
    title: "RecordKar",
    category: "extension",
    badge: "Chrome Extension · Studio",
    tagline: "Privacy-first screen & camera recorder with instant in-browser video editor.",
    description:
      "Lightweight Chrome extension and studio web app for recording screen, camera, or real-time Picture-in-Picture compositions with flexible audio mixing and instant timeline trimming—executing 100% locally with zero server uploads.",
    highlights: [
      "Supports 3 recording modes (Screen, Screen + Camera PiP, Camera) and 4 audio configurations (Muted, Mic, System Audio, or Web Audio API dual mix).",
      "Real-time HTMLCanvasElement compositor with dynamic VP9/VP8/H.264 MediaRecorder negotiation and exports up to 4K.",
      "Instant studio editor to wrap footage in gradient backdrops, adjust padding/rounded corners, trim timelines, and export locally.",
    ],
    techStack: [
      "TypeScript",
      "React",
      "Tailwind CSS",
      "Vite",
      "Chrome MV3",
      "MediaRecorder API",
      "Web Audio API",
    ],
    liveUrl: "https://recordkar.vercel.app/",
    sourceUrl: "https://github.com/PremveerSingh195/recordkar-extension",
    storeUrl:
      "https://chromewebstore.google.com/detail/ipeddbiahmimemkpggckpllnfjfmkgfb",
    featured: true,
  },
  {
    slug: "the-thai-tourism",
    title: "The Thai Tourism",
    category: "fullstack",
    badge: "Full-Stack Web App",
    tagline: "Travel packages and taxi booking platform with Stripe checkout.",
    description:
      "Full-stack travel package and taxi booking platform engineered with Next.js, Node.js, and PostgreSQL—featuring Stripe online payments, multi-currency pricing, rewards, coupon management, dynamic forms, and responsive real-time booking updates.",
    highlights: [
      "Structured booking and itinerary data management backed by PostgreSQL with clean Next.js and Node.js service layers.",
      "Integrated Stripe payment gateway for secure online checkout, multi-currency conversion, coupons, and cart flows.",
      "Built resilient dynamic booking forms with React Hook Form, Zod schema validation, Redux state, and responsive UX.",
    ],
    techStack: [
      "Next.js",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "Stripe",
      "Tailwind CSS",
      "Redux",
      "Zod",
    ],
    liveUrl: "https://thethaitourism.com",
    featured: true,
  },
  {
    slug: "rishtey-ncr",
    title: "RishteyNCR",
    category: "fullstack",
    badge: "Full-Stack Web App",
    tagline: "End-to-end matchmaking web application powered by Next.js and MySQL.",
    description:
      "Full-stack matchmaking platform using Next.js for both client interfaces and server-side API endpoints backed by a MySQL database—supporting onboarding, rich profiles, partner matching, and premium membership workflows.",
    highlights: [
      "Unified Next.js frontend and server-side API endpoints communicating with a relational MySQL schema.",
      "Implemented user registration, authentication with NextAuth, detailed profile creation, and partner-matching workflows.",
      "Clean, responsive interface crafted with Tailwind CSS and lightweight client state management via Jotai.",
    ],
    techStack: [
      "Next.js",
      "MySQL",
      "Tailwind CSS",
      "NextAuth",
      "Jotai",
      "REST APIs",
    ],
    liveUrl: "https://rishteyncr.com/",
    featured: true,
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    label: "Languages",
    items: ["JavaScript (ES6+)", "TypeScript", "Python", "SQL"],
  },
  {
    label: "Frontend",
    items: [
      "React.js",
      "Next.js",
      "Tailwind CSS",
      "Redux",
      "React Query",
      "React Hook Form",
      "Zod",
      "HTML5",
      "CSS3",
    ],
  },
  {
    label: "Backend & APIs",
    items: ["Node.js", "Express.js", "Next.js API Routes", "RESTful APIs"],
  },
  {
    label: "Databases",
    items: ["PostgreSQL", "MongoDB", "MySQL"],
  },
  {
    label: "Integrations & Tools",
    items: ["Stripe Payment Gateway", "Git", "GitHub", "Postman", "Vite", "Chrome MV3"],
  },
];
