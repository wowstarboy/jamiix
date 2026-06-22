import { ClubThread, ClubUser } from "./types";

export const STABLE_USERS: Record<string, ClubUser> = {
  me: {
    username: "@JamiiSpace",
    displayName: "JamiiSpace",
    avatarColor: "bg-indigo-600 text-white",
    isVerified: true,
    isFollowing: false,
    bio: "JamiiSpace early member. Building clean interfaces and exploring decentralized tech. 🚀"
  },
  leo_dev: {
    username: "@leo_dev",
    displayName: "Leo Dev",
    avatarColor: "bg-emerald-600 text-white",
    isVerified: true,
    isFollowing: true,
    bio: "Senior systems engineer. Optimizing high-performance local databases. Obsessed with sub-ms load times.⚡️"
  },
  sophia_thinking: {
    username: "@sophia_thinking",
    displayName: "Sophia Brains",
    avatarColor: "bg-violet-600 text-white",
    isVerified: true,
    isFollowing: true,
    bio: "AI researcher & interface designer. Investigating how humans interact with agentic workflows. 🧠"
  },
  musa_ventures: {
    username: "@musa_ventures",
    displayName: "Musa Ventures",
    avatarColor: "bg-amber-600 text-white",
    isVerified: false,
    isFollowing: true,
    bio: "Tech investor and creator. Looking for products that focus purely on exceptional user experience. 💼"
  },
  sara_creative: {
    username: "@sara_creative",
    displayName: "Sara Creative",
    avatarColor: "bg-pink-600 text-white",
    isVerified: true,
    isFollowing: false,
    bio: "Creative lead & community manager. Crafting visual identities that people fall in love with.🎨"
  }
};

export const INITIAL_THREADS: ClubThread[] = [
  {
    id: "thread-1",
    author: STABLE_USERS.leo_dev,
    content: "Local first and offline capability is the real superpower of modern client state-driven web applications. Cleared cache is the only vulnerability. ⚡️",
    timestamp: "1h",
    likes: 24,
    reposts: 5,
    views: 120,
    replies: [
      {
        id: "rep-1-1",
        author: STABLE_USERS.sophia_thinking,
        content: "Absolutely agree! Latency numbers completely collapse to zero once you adopt a truly client-side cache and persistent Firestore listeners.",
        timestamp: "45m",
        likes: 12,
        reposts: 2,
        views: 85,
        replies: []
      },
      {
        id: "rep-1-2",
        author: STABLE_USERS.musa_ventures,
        content: "Under 80ms is remarkable... This makes the user feed responsive and completely delightful to interact with. Great job!",
        timestamp: "30m",
        likes: 8,
        reposts: 1,
        views: 50,
        replies: []
      }
    ]
  },
  {
    id: "thread-2",
    author: STABLE_USERS.sophia_thinking,
    content: "Just updated my agent prompts to avoid unrequested visual additions and system fluff. Decentered noise, centered negative space. High-contrast simplicity wins always.",
    timestamp: "3h",
    likes: 42,
    reposts: 14,
    views: 310,
    replies: [
      {
        id: "rep-2-1",
        author: STABLE_USERS.me,
        content: "Minimalism is so clean. It makes me focus on content over distracting visual rails.",
        timestamp: "2h",
        likes: 4,
        reposts: 0,
        views: 35,
        replies: []
      }
    ]
  }
];

export const LEGAL_PAGES = {
  about: {
    title: "About JamiiSpace",
    tagline: "Uncompromising modern minimalism.",
    text: "JamiiSpace is a high-performance, real-time social networking environment crafted precisely with clean UI guidelines, elegant negative space, and deep high-contrast aesthetic alignments."
  },
  privacy: {
    title: "Privacy Policy",
    tagline: "Your information belongs entirely to you.",
    text: "Your data privacy is treated with ultimate professional security standards. JamiiSpace runs persistent encrypted nodes. We prioritize user control over system telemetry."
  },
  terms: {
    title: "Terms of Service",
    tagline: "Standard boundaries for an organic community.",
    text: "By using JamiiSpace, you agree to respect community boundaries, avoid automated spam, and participate in organic, authentic social updates."
  },
  contact: {
    title: "Contact Us",
    tagline: "Connect with the engineering, design, or ops teams.",
    text: "Reach out to the JamiiSpace engineering, operations, and community teams anytime. We're active of course on decentralized nodes.",
    email: "support@jamiispace.com",
    hq: "Nairobi Tech Square"
  }
};
