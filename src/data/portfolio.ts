/**
 * Portfolio content: profile, jobs, projects, writing and games.
 * Projects are listed newest and strongest first within each category (see PROJECT_CATEGORIES in site.ts); the homepage picks its own subset in src/app/page.tsx.
 * A project with an empty link has nothing public to link to yet.
 */
export const portfolioData = {
  profile: {
    name: "Anikhet Mulky",
    location: "Newark, CA",
    ctaUrl: "https://drive.google.com/drive/folders/1JWtDnstCsVwS5FhZeWkuXmb8gdrVrWgT?usp=sharing",
  },
  experience: [
    {
      role: "Software Engineer",
      company: "Clover Labs",
      location: "Remote, US",
      date: "Oct 2025 - Present",
      url: "https://cloverlabs.ai/",
      products: [
        {
          name: "Echos",
          url: "https://tryechos.com/",
          description: "AI content engine that generates short-form video and auto-publishes it across social platforms.",
        },
        {
          name: "Red Rover",
          url: "https://tryredrover.com/",
          description: "AI agents that automate Reddit engagement, SEO, and reputation management for brands.",
        },
      ],
    },
    {
      role: "Software & AI Engineering Co-op",
      company: "Peeker AI",
      location: "New York",
      date: "Aug 2024 - May 2025",
      url: "https://www.peeker.ai/",
    },
    {
      role: "Software Engineer",
      company: "Bhabha Atomic Research Centre",
      location: "Mumbai",
      date: "June 2020 - Dec 2020",
    },
  ],
  projects: [
    {
      title: "prunecss",
      category: "tools",
      description: "A Rust alternative to PurgeCSS, published on crates.io. It scans HTML, JSX, Vue and Svelte for the class names you use and removes CSS that can never match: 5–24× faster than the PurgeCSS CLI in its benchmarks, with no wrongly removed rules on any test corpus.",
      link: "https://github.com/Anikhet/prunecss",
      tags: [
        "Rust",
        "CLI",
        "CSS",
        "Performance",
      ],
    },
    {
      title: "Protoboard",
      category: "ai",
      description: "A breadboard you and an AI agent build real circuits on, through WebMCP tools. A real circuit solver runs underneath, so the agent can measure its 555 timer at 2.01 Hz and tune it to 4.00 Hz.",
      link: "https://protoboard-kappa.vercel.app",
      repo: "https://github.com/Anikhet/protoboard",
      tags: [
        "WebMCP",
        "AI Agents",
        "TypeScript",
        "React",
        "Circuit simulation",
      ],
    },
    {
      title: "OutFan",
      category: "apps",
      description: "A native trivia app for iOS and Android with live multiplayer rooms on its own WebSocket server. Claude researches and writes the questions with cited sources, and a second pass fact-checks them.",
      link: "",
      tags: [
        "React Native",
        "Expo",
        "WebSockets",
        "Supabase",
        "Claude",
        "MCP",
      ],
    },
    {
      title: "Snoozy",
      category: "apps",
      description: "Personalized bedtime stories read aloud in a parent's own cloned voice, even when they can't be there.",
      link: "https://apps.apple.com/in/app/snoozy-ai-bedtime-stories/id6768956602",
      tags: [
        "React Native",
        "Expo",
        "LLM",
        "Voice Cloning",
        "Node.js",
      ],
    },
    {
      title: "syslog-triage",
      category: "tools",
      description: "Turns 50,000 noisy log lines a day into a few explained alerts. Go groups the logs into templates, Python flags the odd ones, and a LangGraph agent explains what probably broke.",
      link: "https://github.com/Anikhet/syslog-triage",
      tags: [
        "Go",
        "Python",
        "Redis",
        "LangGraph",
        "AI Agents",
      ],
    },
    {
      title: "Palimpsest",
      category: "tools",
      description: "English subtitles for any video. Whisper transcribes and translates the speech; OCR mode reads subtitles burned into the picture and covers them with the translation.",
      link: "https://github.com/Anikhet/palimpsest",
      tags: [
        "Python",
        "Whisper",
        "OCR",
        "ffmpeg",
      ],
    },
    {
      title: "Logtales",
      category: "games",
      description: "A multiplayer 3D physics game in the browser: race friends on a boulder course, or survive the floor-is-lava mode.",
      link: "https://logtales.vercel.app",
      tags: [
        "Three.js",
        "React Three Fiber",
        "Rapier",
        "PartyKit",
      ],
    },
    {
      title: "GTA Punjab",
      category: "games",
      description: "A stylized 3D browser sandbox set in a fictional Punjab town: drive a jeep, explore the market and fields, and finish a four-stop delivery route.",
      link: "https://gta-punjab.vercel.app",
      tags: [
        "Three.js",
        "TypeScript",
      ],
    },
    {
      title: "Drip",
      category: "apps",
      description: "AI streetwear stylist: brain-dump your closet, pick a micro-tribe and occasion, get a head-to-toe fit built mostly from what you own.",
      link: "https://github.com/Anikhet",
      tags: [
        "Next.js",
        "SwiftUI",
        "GPT-5",
        "Trigger.dev",
        "Supabase",
      ],
    },
    {
      title: "DevInterview.AI",
      category: "ai",
      description: "AI mock-interview studio with a live avatar interviewer that tracks your face and lip-syncs its replies in real time.",
      link: "https://github.com/Anikhet",
      tags: [
        "React",
        "Three.js",
        "MediaPipe",
        "WebAudio",
        "TypeScript",
      ],
    },
    {
      title: "AstroAgent",
      category: "ai",
      description: "Point your phone at the sky and an AI tells you what you're looking at, using real ephemeris data to answer natural-language questions about the night sky.",
      link: "https://www.tella.tv/video/astroagent-18yh",
      tags: [
        "AI Agents",
        "Ephemeris",
        "Next.js",
        "Computer Vision",
      ],
    },
    {
      title: "Racing Car Reinforcement Learning",
      category: "games",
      description: "Autonomous cars learn to navigate a race track through neuroevolution, with real-time physics and 5-sensor raycasting.",
      link: "https://github.com/Anikhet/pytorch-tutorial/tree/main/racing_car_rl",
      tags: [
        "Python",
        "PyTorch",
        "Pygame",
        "Genetic Algorithms",
        "Reinforcement Learning",
      ],
    },
    {
      title: "Discord Knowledge Bot",
      category: "ai",
      description: "Production-grade Q&A Discord bot using RAG with GPT-4o and OpenAI embeddings.",
      link: "https://github.com/Anikhet",
      tags: [
        "Node.js",
        "GPT-4o",
        "Supabase",
        "RAG",
        "EC2",
      ],
    },
    {
      title: "MicroCart",
      category: "earlier",
      description: "Microservices-based e-commerce platform with server-side rendering and scalable GraphQL APIs.",
      link: "https://github.com/Anikhet",
      tags: [
        "Next.js",
        "Node.js",
        "GraphQL",
        "Docker",
        "Kubernetes",
      ],
    },
    {
      title: "Apify Web Scraper",
      category: "earlier",
      description: "A powerful web scraper built with Apify.",
      link: "https://peeker-apify.vercel.app/",
      tags: [
        "Apify",
        "Web Scraping",
        "Node.js",
      ],
    },
    {
      title: "Distance Visualizer",
      category: "earlier",
      description: "Visualizing distances using MapGL.",
      link: "https://map-wanderer-visualizer.vercel.app/",
      tags: [
        "MapGL",
        "React",
        "Geolocation",
      ],
    },
    {
      title: "ROI Calculator",
      category: "earlier",
      description: "Calculate Return on Investment easily.",
      link: "https://roi-calculator-kohl.vercel.app/",
      tags: [
        "React",
        "TypeScript",
        "Finance",
      ],
    },
    {
      title: "AirBnb Clone",
      category: "earlier",
      description: "A full-stack clone of AirBnb.",
      link: "https://roomie-three.vercel.app/",
      tags: [
        "Next.js",
        "MongoDB",
        "Tailwind",
      ],
    },
  ],
  writingProfileUrl: "https://medium.com/@anikhetmulky",
  writing: [
    {
      title: "Turning Discord into a Knowledge Engine: A Practical RAG-Powered Bot",
      blurb: "How I built a production Q&A Discord bot with retrieval-augmented generation, GPT-4o, and OpenAI embeddings.",
      tags: [
        "RAG",
        "GPT-4o",
        "Discord",
        "Node.js",
      ],
      url: "https://medium.com/@anikhetmulky/turning-discord-into-a-knowledge-engine-a-practical-rag-powered-bot-c4ae45b2ac48",
    },
    {
      title: "How I Passed the AWS Certified Cloud Practitioner Exam in Just 24 Hours",
      blurb: "A focused, no-fluff study plan for clearing the AWS Cloud Practitioner cert in a single day.",
      tags: [
        "AWS",
        "Certification",
        "Cloud",
      ],
      url: "https://medium.com/@anikhetmulky/how-i-passed-the-aws-certified-cloud-practitioner-exam-in-just-24-hours-c3105182b99e",
    },
  ],
  games: [
    {
      name: "Deadlock",
      status: "Grinding",
      meta: "Valve · Hero Shooter / MOBA · 2024",
      cover: {
        src: "/games-deadlock.jpg",
        alt: "Deadlock cover art",
      },
    },
    {
      name: "ARC Raiders",
      status: "Extraction",
      meta: "Embark Studios · Co-op Extraction Shooter · 2025",
      cover: {
        src: "/games-arc-raiders.jpg",
        alt: "ARC Raiders cover art",
      },
    },
    {
      name: "Megabonk",
      status: "Roguelite",
      meta: "vedinad · Survivor-like Roguelite · 2025",
      cover: {
        src: "/games-megabonk.jpg",
        alt: "Megabonk cover art",
      },
    },
    {
      name: "Valorant",
      status: "Competitive",
      meta: "Riot Games · Tactical Shooter · 2020",
      cover: {
        src: "/games-valorant.jpg",
        alt: "Valorant cover art",
      },
    },
    {
      name: "Fallout 3",
      status: "Wandering",
      meta: "Bethesda Game Studios · Action RPG · 2008",
      cover: {
        src: "/games-fallout-3.jpg",
        alt: "Fallout 3 cover art",
      },
    },
    {
      name: "Kingdom Come: Deliverance",
      status: "Role-play",
      meta: "Warhorse Studios · Historical RPG · 2018",
      cover: {
        src: "/games-kingdom-come.jpg",
        alt: "Kingdom Come: Deliverance cover art",
      },
    },
    {
      name: "Apex Legends",
      status: "Ranked",
      meta: "Respawn Entertainment · Battle Royale · 2019",
      cover: {
        src: "/games-apex-legends.jpg",
        alt: "Apex Legends cover art",
      },
    },
    {
      name: "Elden Ring",
      status: "Exploring",
      meta: "FromSoftware · Action RPG · 2022",
      cover: {
        src: "/games-elden-ring.jpg",
        alt: "Elden Ring cover art",
      },
    },
    {
      name: "Rocket League",
      status: "Casual",
      meta: "Psyonix · Sports / Vehicular Soccer · 2015",
      cover: {
        src: "/games-rocket-league.jpg",
        alt: "Rocket League cover art",
      },
    },
    {
      name: "Battlefield 6",
      status: "Squadding",
      meta: "Battlefield Studios · FPS · 2025",
      cover: {
        src: "/games-battlefield-6.jpg",
        alt: "Battlefield 6 cover art",
      },
    },
    {
      name: "Rainbow Six Siege X",
      status: "Tactical",
      meta: "Ubisoft Montreal · Tactical Shooter · 2025",
      cover: {
        src: "/games-rainbow-six-siege.jpg",
        alt: "Rainbow Six Siege X cover art",
      },
    },
    {
      name: "Counter-Strike 2",
      status: "Competitive",
      meta: "Valve · Tactical Shooter · 2023",
      cover: {
        src: "/games-counter-strike-2.jpg",
        alt: "Counter-Strike 2 cover art",
      },
    },
  ],
} as const;
