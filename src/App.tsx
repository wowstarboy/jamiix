import React, { useState, useEffect, useRef } from "react";
import { TabType, ClubThread, ClubUser, ClubReply } from "./types";
import { STABLE_USERS, INITIAL_THREADS, LEGAL_PAGES } from "./data";
import ThreadCard from "./components/ThreadCard";
import Avatar from "./components/Avatar";
import VerificationBadge from "./components/VerificationBadge";
import LoginPage from "./components/LoginPage";
import { motion, AnimatePresence } from "motion/react";
import * as Icons from "lucide-react";
import { collection, onSnapshot, doc, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "./lib/firebase";

const SmoothCount = ({ count }: { count?: number }) => {
  if (!count || count <= 0) return null;
  return (
    <motion.span
      key={count}
      initial={{ opacity: 0, scale: 0.82 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 450, damping: 20 }}
      className="text-xs font-mono ml-1.5 select-none"
    >
      {count}
    </motion.span>
  );
};

const CircularRepostIcon = ({ className = "w-[18px] h-[18px]" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    stroke="currentColor"
    strokeWidth="2.25"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 16h5v5" />
  </svg>
);

const renderStyledText = (text: string) => {
  if (!text) return null;
  const regex = /(https?:\/\/[^\s]+|@[a-zA-Z0-9_]+|#[a-zA-Z0-9_\u00C0-\u00FF\w]+)/g;
  const parts = text.split(regex);
  return parts.map((part, i) => {
    if (part.startsWith('http://') || part.startsWith('https://')) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 hover:underline hover:text-blue-600 transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      );
    } else if (part.startsWith('@')) {
      return (
        <span
          key={i}
          className="text-blue-500 font-semibold cursor-pointer hover:underline"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          {part}
        </span>
      );
    } else if (part.startsWith('#')) {
      return (
        <span
          key={i}
          className="text-blue-500 font-semibold cursor-pointer hover:underline"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          {part}
        </span>
      );
    }
    return part;
  });
};

const MediaPickerView = ({ 
  onSelectPhoto, 
  onSelectVideo 
}: { 
  onSelectPhoto: (url: string) => void; 
  onSelectVideo: (url: string) => void;
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"photos" | "videos">("photos");
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  const presetPhotos = [
    { name: "Scenic Valley", url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80" },
    { name: "Minimal Desk", url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80" },
    { name: "Cyber City", url: "https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?auto=format&fit=crop&w=600&q=80" },
    { name: "Cosmic Galaxy", url: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80" },
    { name: "Quiet Sunset", url: "https://images.unsplash.com/photo-1472214222541-d510753a8707?auto=format&fit=crop&w=600&q=80" },
    { name: "Abstract Fluid", url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80" }
  ];

  const presetVideos = [
    { name: "Neon Loop", url: "https://assets.mixkit.co/videos/preview/mixkit-cyberpunk-concept-with-neon-laser-tunnel-44933-large.mp4" },
    { name: "Laser lights", url: "https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-loop-42845-large.mp4" },
    { name: "Window rain", url: "https://assets.mixkit.co/videos/preview/mixkit-rain-drops-on-glass-window-loop-33061-large.mp4" }
  ];

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      if (file.type.startsWith("video/")) {
        onSelectVideo(url);
      } else {
        onSelectPhoto(url);
      }
    }
  };

  return (
    <div className="space-y-4 text-left">
      <div className="flex gap-2 border-b border-zinc-150 dark:border-zinc-900 pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab("photos")}
          className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeSubTab === "photos"
              ? "bg-zinc-900 text-white dark:bg-white dark:text-black shadow-xs"
              : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          Photos
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab("videos")}
          className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            activeSubTab === "videos"
              ? "bg-zinc-900 text-white dark:bg-white dark:text-black shadow-xs"
              : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          Videos (Looping)
        </button>
      </div>

      {activeSubTab === "photos" ? (
        <div className="grid grid-cols-3 gap-2">
          {presetPhotos.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onSelectPhoto(img.url)}
              className="relative aspect-square rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800/80 hover:opacity-85 shadow-xs transition-opacity cursor-pointer block"
            >
              <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {presetVideos.map((vid, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onSelectVideo(vid.url)}
              className="relative aspect-square rounded-lg overflow-hidden border border-zinc-205 dark:border-zinc-800/80 hover:opacity-85 shadow-xs transition-opacity bg-black cursor-pointer block"
            >
              <video src={vid.url} autoPlay muted loop playsInline className="w-full h-full object-cover pointer-events-none" />
            </button>
          ))}
        </div>
      )}

      {/* Styled browser file upload */}
      <input
        type="file"
        ref={hiddenInputRef}
        onChange={handleCustomUpload}
        accept="image/*,video/*"
        className="hidden"
      />
      <button
        type="button"
        onClick={() => hiddenInputRef.current?.click()}
        className="w-full py-2.5 px-4 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 bg-white dark:bg-black/40 text-xs font-bold text-zinc-650 dark:text-zinc-350 flex items-center justify-center gap-2 cursor-pointer transition-colors"
      >
        <Icons.Upload className="w-4 h-4 text-indigo-500" />
        <span>Load from keyboard/device (Photo/Video)</span>
      </button>
    </div>
  );
};

const PollCreatorView = ({ 
  onAttach 
}: { 
  onAttach: (poll: { question: string; options: { text: string; votes: number }[] }) => void;
}) => {
  const [question, setQuestion] = useState("");
  const [opt1, setOpt1] = useState("");
  const [opt2, setOpt2] = useState("");
  const [opt3, setOpt3] = useState("");
  const [opt4, setOpt4] = useState("");
  const [showOpt3, setShowOpt3] = useState(false);
  const [showOpt4, setShowOpt4] = useState(false);

  const handleCreate = () => {
    if (!question.trim() || !opt1.trim() || !opt2.trim()) return;
    const options = [
      { text: opt1.trim(), votes: 0 },
      { text: opt2.trim(), votes: 0 }
    ];
    if (showOpt3 && opt3.trim()) {
      options.push({ text: opt3.trim(), votes: 0 });
    }
    if (showOpt4 && opt4.trim()) {
      options.push({ text: opt4.trim(), votes: 0 });
    }
    onAttach({ question: question.trim(), options });
  };

  return (
    <div className="space-y-3.5 text-left">
      <div className="space-y-1">
        <label className="text-[10px] font-mono font-bold tracking-wider text-zinc-500 dark:text-zinc-400">
          POLL QUESTION
        </label>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. Best mobile framework?"
          className="w-full text-xs px-3 py-2 bg-white dark:bg-black border border-zinc-200 dark:border-zinc-850 rounded-lg outline-none text-zinc-900 dark:text-white focus:border-indigo-500"
        />
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-mono font-bold tracking-wider text-zinc-500 dark:text-zinc-400">
          OPTIONS
        </label>
        <input
          type="text"
          value={opt1}
          onChange={(e) => setOpt1(e.target.value)}
          placeholder="Option 1"
          className="w-full text-xs px-3 py-2 bg-white dark:bg-black border border-zinc-200 dark:border-zinc-850 rounded-lg outline-none text-zinc-900 dark:text-white"
        />
        <input
          type="text"
          value={opt2}
          onChange={(e) => setOpt2(e.target.value)}
          placeholder="Option 2"
          className="w-full text-xs px-3 py-2 bg-white dark:bg-black border border-zinc-200 dark:border-zinc-850 rounded-lg outline-none text-zinc-900 dark:text-white"
        />

        {showOpt3 ? (
          <input
            type="text"
            value={opt3}
            onChange={(e) => setOpt3(e.target.value)}
            placeholder="Option 3"
            className="w-full text-xs px-3 py-2 bg-white dark:bg-black border border-zinc-200 dark:border-zinc-850 rounded-lg outline-none text-zinc-900 dark:text-white"
          />
        ) : (
          <button
            type="button"
            onClick={() => setShowOpt3(true)}
            className="text-[11px] font-bold text-indigo-500 hover:underline flex items-center gap-1 cursor-pointer"
          >
            + Add Option
          </button>
        )}

        {showOpt3 && (
          showOpt4 ? (
            <input
              type="text"
              value={opt4}
              onChange={(e) => setOpt4(e.target.value)}
              placeholder="Option 4"
              className="w-full text-xs px-3 py-2 bg-white dark:bg-black border border-zinc-200 dark:border-zinc-850 rounded-lg outline-none text-zinc-900 dark:text-white"
            />
          ) : (
            <button
              type="button"
              onClick={() => setShowOpt4(true)}
              className="text-[11px] font-bold text-indigo-500 hover:underline flex items-center gap-1 cursor-pointer"
            >
              + Add Option
            </button>
          )
        )}
      </div>

      <button
        type="button"
        disabled={!question.trim() || !opt1.trim() || !opt2.trim()}
        onClick={handleCreate}
        className="w-full py-2 bg-indigo-600 disabled:bg-zinc-150 dark:disabled:bg-zinc-905 hover:bg-indigo-700 text-white dark:disabled:text-zinc-600 disabled:text-zinc-400 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
      >
        <Icons.Check className="w-3.5 h-3.5" />
        <span>Attach Poll to Post</span>
      </button>
    </div>
  );
};

const StickerPickerView = ({ 
  onSelect 
}: { 
  onSelect: (url: string) => void;
}) => {
  const stickers = [
    { name: "Rocket", url: "https://fonts.gstatic.com/s/e/notoemoji/latest/1f680/512.gif" },
    { name: "Fire", url: "https://fonts.gstatic.com/s/e/notoemoji/latest/1f525/512.gif" },
    { name: "Verified", url: "https://fonts.gstatic.com/s/e/notoemoji/latest/2b50/512.gif" },
    { name: "Laptop", url: "https://fonts.gstatic.com/s/e/notoemoji/latest/1f4bb/512.gif" },
    { name: "Brain", url: "https://fonts.gstatic.com/s/e/notoemoji/latest/1f9e0/512.gif" },
    { name: "Heart", url: "https://fonts.gstatic.com/s/e/notoemoji/latest/2764_fe0f_200d_1f525/512.gif" },
    { name: "Trophy", url: "https://fonts.gstatic.com/s/e/notoemoji/latest/1f3c6/512.gif" },
    { name: "Sparkles", url: "https://fonts.gstatic.com/s/e/notoemoji/latest/2728/512.gif" }
  ];

  return (
    <div className="grid grid-cols-4 gap-3">
      {stickers.map((stk, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect(stk.url)}
          className="aspect-square p-2 rounded-xl border border-zinc-200 dark:border-zinc-850/60 bg-white dark:bg-zinc-900 flex items-center justify-center hover:scale-105 active:scale-95 cursor-pointer block group transition-all"
          title={stk.name}
        >
          <img src={stk.url} alt={stk.name} className="w-14 h-14 object-contain group-hover:rotate-3 transition-transform pointer-events-none" />
        </button>
      ))}
    </div>
  );
};

const GifPickerView = ({ 
  onSelect 
}: { 
  onSelect: (url: string) => void;
}) => {
  const [search, setSearch] = useState("");

  const gifs = [
    { name: "Typing keyboard", url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3pnaTh6NXZpa3A4cmY0cDBiOXoydjcxOWtmeDhqMXY0czYwNzYwdiZlcD12MV9pbnRlcm5hbF9naWZfYnlfZ2lwaCZjdD1n/lTQF0ODLLjhza/giphy.gif" },
    { name: "Success celebration", url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExcm41NW5ubWFpZ3dqam5rbXBvOHAwNTVtdWtsMXV3YWJ1YTI0eDFzeCZlcD12MV9pbnRlcm5hbF9naWZfYnlfZ2lwaCZjdD1n/3o7aD2saalBwwscdBS/giphy.gif" },
    { name: "Mind blown", url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3pnaTh6NXZpa3A4cmY0cDBiOXoydjcxOWtmeDhqMXY0czYwNzYwdiZlcD12MV9pbnRlcm5hbF9naWZfYnlfZ2lwaCZjdD1n/LmN8OYUiLIrCg/giphy.gif" },
    { name: "Success kid", url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbDVpdjd3cHlyY3p6ZnNpOXN5ZDhucTJsczByYTNhZWtzYmxha3YxaCZlcD12MV9pbnRlcm5hbF9naWZfYnlfZ2lwaCZjdD1n/111ebonMs96YFy/giphy.gif" },
    { name: "Cute coding kitten", url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExd2RhaHdzMzJ5Nm1mMGoxZnBwdXoydnNpOW94MHV0MW93aTZqdW8wOCZlcD12MV9pbnRlcm5hbF9naWZfYnlfZ2lwaCZjdD1n/JIX9t2j0ZTN9S/giphy.gif" },
    { name: "Minions happy dance", url: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExYnRyMzE4dnRtYmdwcnJhb20zanJtcmN2M3p2YmpuMG9rdXBlbXoyeiZlcD12MV9pbnRlcm5hbF9naWZfYnlfZ2lwaCZjdD1n/125WvQGXcUfEgw/giphy.gif" }
  ];

  const filteredGifs = gifs.filter(g => g.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-3 text-left">
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search funny GIFs..."
        className="w-full text-xs px-3 py-2 bg-white dark:bg-black border border-zinc-200 dark:border-zinc-850 rounded-lg outline-none text-zinc-900 dark:text-white"
      />

      <div className="grid grid-cols-2 gap-2.5">
        {filteredGifs.map((g, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(g.url)}
            className="rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 hover:scale-[1.01] transition-all aspect-video bg-black cursor-pointer block"
            title={g.name}
          >
            <img src={g.url} alt={g.name} className="w-full h-full object-cover pointer-events-none" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("feed");
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [selectedReplyId, setSelectedReplyId] = useState<string | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [isLoading, setIsLoading] = useState(true);
  const [inlineReplyActive, setInlineReplyActive] = useState(false);
  const isPopStateRef = React.useRef(false);
  
  // Pull-to-refresh state and touch logic
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startYRef = React.useRef(0);
  const isPullingRef = React.useRef(false);
  
  // App state
  const [threads, setThreads] = useState<ClubThread[]>([]);
  const [currentUser, setCurrentUser] = useState<ClubUser>(() => {
    const saved = localStorage.getItem("jamiispace_me_v1");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return STABLE_USERS.me;
      }
    }
    return STABLE_USERS.me;
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem("jamiispace_logged_in_status_v1") === "true" || !!localStorage.getItem("jamiispace_me_v1");
  });

  // Profile management states
  const [profileSubTab, setProfileSubTab] = useState<"posts" | "replies" | "reels">("posts");
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMenuDrawer, setShowMenuDrawer] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState("");
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAvatarColor, setEditAvatarColor] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const openEditModal = () => {
    setEditDisplayName(currentUser.displayName);
    setEditUsername(currentUser.username);
    setEditBio(currentUser.bio);
    setEditAvatarColor(currentUser.avatarColor || "bg-indigo-500 text-white");
    setShowEditProfileModal(true);
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDisplayName.trim()) return;

    let processedUsername = editUsername.trim();
    if (processedUsername && !processedUsername.startsWith("@")) {
      processedUsername = "@" + processedUsername;
    }

    const updatedUser: ClubUser = {
      ...currentUser,
      displayName: editDisplayName.trim(),
      username: processedUsername || "@JamiiSpace",
      bio: editBio.trim(),
      avatarColor: editAvatarColor,
    };

    setCurrentUser(updatedUser);
    localStorage.setItem("jamiispace_me_v1", JSON.stringify(updatedUser));

    // Update matches in current threads
    const updatedThreads = threads.map(t => {
      if (t.author.username === currentUser.username || t.author.username === "@JamiiSpace") {
        return {
          ...t,
          author: updatedUser
        };
      }
      return t;
    });
    saveLiveThreads(updatedThreads);
    setShowEditProfileModal(false);
    triggerToast("Profile imesasishwa kikamilifu!");
  };
  
  // Form states
  const [newThreadContent, setNewThreadContent] = useState("");
  const [newThreadImage, setNewThreadImage] = useState("");
  const [newThreadVideo, setNewThreadVideo] = useState("");
  const [newThreadSticker, setNewThreadSticker] = useState("");
  const [newThreadGif, setNewThreadGif] = useState("");
  const [newThreadPoll, setNewThreadPoll] = useState<{
    question: string;
    options: { text: string; votes: number }[];
  } | null>(null);
  const [activePicker, setActivePicker] = useState<"none" | "media" | "poll" | "sticker" | "gif">("none");
  const [showImageInput, setShowImageInput] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Custom notifications (Activity)
  const [notifications, setNotifications] = useState<Array<{ id: string; type: 'like' | 'reply' | 'follow'; user: ClubUser; text: string; time: string; linkId?: string }>>([
    { id: "notif-1", type: "follow", user: STABLE_USERS.leo_dev, text: "started following you", time: "1h" },
    { id: "notif-2", type: "like", user: STABLE_USERS.sophia_thinking, text: "liked your comment", time: "2h" },
    { id: "notif-3", type: "reply", user: STABLE_USERS.musa_ventures, text: "replied: 'Under 80ms is remarkable...'", time: "3h" }
  ]);

  // Loading/typing states
  const [isBotTyping, setIsBotTyping] = useState<string | null>(null);

  // Reels state with distinct visual layouts
  const [reels, setReels] = useState([
    {
      id: "reel-1",
      author: STABLE_USERS.leo_dev,
      content: "Debugging in production again! 🚀 Deploying some server-side proxy filters safely under 80ms.",
      music: "Leo Dev - Production Bass (Original Audio)",
      likes: 412,
      comments: 31,
      shares: 98,
      isLiked: false,
      color: "from-blue-600/30 via-zinc-900 to-black/80"
    },
    {
      id: "reel-2",
      author: STABLE_USERS.sophia_thinking,
      content: "Visualizing complex network nodes using D3.js. High-contrast diagrams make understanding architectures so much easier. ✨🎨",
      music: "Sophia - Creative Calm (Lofi Ambient)",
      likes: 582,
      comments: 49,
      shares: 114,
      isLiked: false,
      color: "from-indigo-600/30 via-zinc-900 to-black/80"
    },
    {
      id: "reel-3",
      author: STABLE_USERS.musa_ventures,
      content: "Scale your startup without breaking the bank. Always focus on durable cloud databases and clean caching strategies! 📊💸",
      music: "Musa V - Business Mindset (Original Audio)",
      likes: 247,
      comments: 18,
      shares: 42,
      isLiked: false,
      color: "from-emerald-600/30 via-zinc-900 to-black/80"
    }
  ]);

  // Messages and chats state
  const [chats, setChats] = useState<{
    [userId: string]: Array<{
      id: string;
      sender: "me" | "them";
      text: string;
      timestamp: string;
    }>
  }>({
    "sophia_thinking": [
      { id: "m1", sender: "them", text: "Habari gani rafiki? Nimeona post yako mpya vizuri sana!", timestamp: "1h ago" },
      { id: "m2", sender: "me", text: "Asante sana Sophia! Nimefurahi kusikia hivyo.", timestamp: "45m ago" },
      { id: "m3", sender: "them", text: "Je, unadhani tunaweza kufanya projects pamoja za tech hivi karibuni?", timestamp: "10m ago" },
    ],
    "leo_dev": [
      { id: "m4", sender: "them", text: "Vipi bro, code inatiki? Check lile speed test letu jipya.", timestamp: "2h ago" },
      { id: "m5", sender: "me", text: "Inatiki sana Leo! Nimependa optimization uliyofanya.", timestamp: "1h ago" },
    ],
    "musa_ventures": [
      { id: "m6", sender: "them", text: "Habari, nilikuwa naulizia kama kuna nafasi ya kutangaza biashara yangu.", timestamp: "1d ago" },
    ]
  });
  const [selectedChatUserId, setSelectedChatUserId] = useState<string | null>(null);
  const [newDirectMessageText, setNewDirectMessageText] = useState("");

  // Auto-detect browser light/dark mode and apply correctly
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    
    const syncTheme = (isDark: boolean) => {
      const root = window.document.documentElement;
      const body = window.document.body;
      if (isDark) {
        setTheme("dark");
        root.classList.add("dark");
        body.classList.add("dark");
        root.style.backgroundColor = "#000000";
        body.style.backgroundColor = "#000000";
      } else {
        setTheme("light");
        root.classList.remove("dark");
        body.classList.remove("dark");
        root.style.backgroundColor = "#ffffff";
        body.style.backgroundColor = "#ffffff";
      }
    };

    // Initialize
    syncTheme(mediaQuery.matches);

    // Watch for device change
    const handleDeviceThemeChange = (e: MediaQueryListEvent) => {
      syncTheme(e.matches);
    };

    mediaQuery.addEventListener("change", handleDeviceThemeChange);
    return () => mediaQuery.removeEventListener("change", handleDeviceThemeChange);
  }, []);

  // Pull-to-refresh handler
  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      // Only enable pulling when scrolled to the very top
      if (window.scrollY <= 0 && !isRefreshing && activeTab === "feed") {
        startYRef.current = e.touches[0].clientY;
        isPullingRef.current = true;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isPullingRef.current || isRefreshing || activeTab !== "feed") return;
      const currentY = e.touches[0].clientY;
      const diff = currentY - startYRef.current;
      
      if (diff > 0) {
        // Prevent default scrolling behaviour only when pulling down
        if (e.cancelable) {
          e.preventDefault();
        }
        // Apply resistance (rubber-banding effect)
        const distance = Math.pow(diff, 0.85);
        setPullDistance(distance);
      } else {
        setPullDistance(0);
      }
    };

    const handleTouchEnd = () => {
      if (!isPullingRef.current) return;
      isPullingRef.current = false;
      
      // If pulled past threshold (e.g., 65px), trigger refresh
      if (pullDistance > 65 && !isRefreshing) {
        // Short vibration
        if (window.navigator?.vibrate) {
          window.navigator.vibrate(30);
        }
        setIsRefreshing(true);
        setIsLoading(true);
        setPullDistance(0);
        
        // Simulating load / refresh smooth rotators
        setTimeout(() => {
          setIsRefreshing(false);
          setIsLoading(false);
        }, 1500);
      } else {
        setPullDistance(0);
      }
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: false });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [pullDistance, isRefreshing, activeTab]);

  // Back button handling logic for devices & browsers
  useEffect(() => {
    // Set initial state on mount if it doesn't exist
    if (!window.history.state) {
      window.history.replaceState({
        activeTab: "feed",
        selectedThreadId: null,
        selectedReplyId: null,
        showEditProfileModal: false,
        showMenuDrawer: false
      }, "");
    }

    const handlePopState = (event: PopStateEvent) => {
      isPopStateRef.current = true;
      if (event.state) {
        const s = event.state;
        if (s.activeTab) setActiveTab(s.activeTab);
        setSelectedThreadId(s.selectedThreadId || null);
        setSelectedReplyId(s.selectedReplyId || null);
        setShowEditProfileModal(!!s.showEditProfileModal);
        setShowMenuDrawer(!!s.showMenuDrawer);
      } else {
        setActiveTab("feed");
        setSelectedThreadId(null);
        setSelectedReplyId(null);
        setShowEditProfileModal(false);
        setShowMenuDrawer(false);
      }
      setTimeout(() => {
        isPopStateRef.current = false;
      }, 50);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (isPopStateRef.current) return;
    
    const cur = window.history.state;
    if (
      cur &&
      cur.activeTab === activeTab &&
      cur.selectedThreadId === selectedThreadId &&
      cur.selectedReplyId === selectedReplyId &&
      cur.showEditProfileModal === showEditProfileModal &&
      cur.showMenuDrawer === showMenuDrawer
    ) {
      return;
    }
    
    window.history.pushState({
      activeTab,
      selectedThreadId,
      selectedReplyId,
      showEditProfileModal,
      showMenuDrawer
    }, "");
  }, [activeTab, selectedThreadId, selectedReplyId, showEditProfileModal, showMenuDrawer]);

  // Load and listen to threads from Firestore in real-time
  useEffect(() => {
    const colRef = collection(db, "threads");
    const unsubscribe = onSnapshot(colRef, async (snapshot) => {
      if (snapshot.empty) {
        // Seed INITIAL_THREADS into Firestore!
        const initialWithTimestamps = INITIAL_THREADS.map((thread, index) => {
          let offsetMs = (index + 1) * 2 * 60 * 60 * 1000; // 2h, 4h, 6h
          return {
            ...thread,
            createdAt: Date.now() - offsetMs
          };
        });
        
        for (const thread of initialWithTimestamps) {
          try {
            await setDoc(doc(db, "threads", thread.id), thread);
          } catch (err) {
            console.error("Error seeding thread", thread.id, err);
          }
        }
        setIsLoading(false);
      } else {
        const loaded: ClubThread[] = [];
        snapshot.forEach((docSnap) => {
          loaded.push(docSnap.data() as ClubThread);
        });
        
        // Sort by createdAt desc, fall back to timestamp or doc ID
        loaded.sort((a, b) => {
          const aTime = a.createdAt || 0;
          const bTime = b.createdAt || 0;
          return bTime - aTime;
        });
        
        setThreads(loaded);
        setIsLoading(false);
      }
    }, (error) => {
      console.error("Firestore onSnapshot error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const saveLiveThreads = async (updated: ClubThread[]) => {
    // Optimistic local state update
    setThreads(updated);
    localStorage.setItem("jamiispace_threads_v1", JSON.stringify(updated));

    // Sync individual additions, updates or deletions in Firestore
    try {
      // 1. Detect deletions
      const updatedIds = new Set(updated.map(t => t.id));
      for (const t of threads) {
        if (!updatedIds.has(t.id)) {
          await deleteDoc(doc(db, "threads", t.id));
        }
      }

      // 2. Detect additions and updates
      const currentMap = new Map<string, ClubThread>(threads.map(t => [t.id, t]));
      for (const t of updated) {
        const old = currentMap.get(t.id);
        if (!old) {
          // New thread
          const threadToWrite = {
            ...t,
            createdAt: t.createdAt || Date.now()
          };
          await setDoc(doc(db, "threads", t.id), threadToWrite);
        } else {
          // Existed thread. Check if content or likes/replies changed
          const hasChanged = JSON.stringify(old) !== JSON.stringify(t);
          if (hasChanged) {
            const threadToWrite = {
              ...t,
              createdAt: old.createdAt || t.createdAt || Date.now()
            };
            await setDoc(doc(db, "threads", t.id), threadToWrite);
          }
        }
      }
    } catch (e) {
      console.error("Firestore sync error inside saveLiveThreads:", e);
    }
  };

  // Like interaction
  const handleLike = (id: string) => {
    const updated = threads.map((th) => {
      if (th.id === id) {
        const isCurrentlyLiked = !!th.isLikedByUser;
        return {
          ...th,
          isLikedByUser: !isCurrentlyLiked,
          likes: isCurrentlyLiked ? Math.max(0, th.likes - 1) : th.likes + 1
        };
      }
      return th;
    });
    saveLiveThreads(updated);

    // Push simulated notification occasionally
    const targetTh = threads.find(t => t.id === id);
    if (targetTh && !targetTh.isLikedByUser && targetTh.author.username !== currentUser.username) {
      const newNotif = {
        id: `notif-like-${Date.now()}`,
        type: "like" as const,
        user: currentUser,
        text: `liked your thread: "${targetTh.content.substring(0, 30)}..."`,
        time: "now"
      };
      setNotifications(prev => [newNotif, ...prev]);
    }
  };

  // Repost interaction
  const handleRepost = (id: string) => {
    const updated = threads.map((th) => {
      if (th.id === id) {
        const isReposted = !!th.isRepostedByUser;
        return {
          ...th,
          isRepostedByUser: !isReposted,
          reposts: isReposted ? Math.max(0, th.reposts - 1) : th.reposts + 1
        };
      }
      return th;
    });
    saveLiveThreads(updated);
  };

  // Add Comment (Reply) manually in client
  const handleAddReply = (threadId: string, replyContent: string) => {
    const newReply: ClubReply = {
      id: `rep-${Date.now()}`,
      author: currentUser,
      content: replyContent,
      timestamp: "now",
      likes: 0
    };

    const updated = threads.map((th) => {
      if (th.id === threadId) {
        return {
          ...th,
          replies: [...th.replies, newReply]
        };
      }
      return th;
    });
    saveLiveThreads(updated);
  };

  // Add sub-reply to a reply manually in client
  const handleAddSubReply = (threadId: string, replyId: string, subReplyContent: string) => {
    const newSubReply: ClubReply = {
      id: `sub-rep-${Date.now()}`,
      author: currentUser,
      content: subReplyContent,
      timestamp: "now",
      likes: 0,
      replies: []
    };

    const updated = threads.map((th) => {
      if (th.id === threadId) {
        return {
          ...th,
          replies: th.replies.map((re) => {
            if (re.id === replyId) {
              return {
                ...re,
                replies: [...(re.replies || []), newSubReply]
              };
            }
            return re;
          })
        };
      }
      return th;
    });
    saveLiveThreads(updated);
  };

  const handleLikeReply = (threadId: string, replyId: string) => {
    const updated = threads.map((th) => {
      if (th.id === threadId) {
        return {
          ...th,
          replies: th.replies.map((re) => {
            if (re.id === replyId) {
              const isLiked = !re.isLikedByUser;
              return {
                ...re,
                isLikedByUser: isLiked,
                likes: re.likes + (isLiked ? 1 : -1)
              };
            }
            return re;
          })
        };
      }
      return th;
    });
    saveLiveThreads(updated);
  };

  const handleRepostReply = (threadId: string, replyId: string) => {
    const updated = threads.map((th) => {
      if (th.id === threadId) {
        return {
          ...th,
          replies: th.replies.map((re) => {
            if (re.id === replyId) {
              const isReposted = !re.isRepostedByUser;
              return {
                ...re,
                isRepostedByUser: isReposted,
                reposts: (re.reposts || 0) + (isReposted ? 1 : -1)
              };
            }
            return re;
          })
        };
      }
      return th;
    });
    saveLiveThreads(updated);
  };

  const handleLikeSubReply = (threadId: string, replyId: string, subReplyId: string) => {
    const updated = threads.map((th) => {
      if (th.id === threadId) {
        return {
          ...th,
          replies: th.replies.map((re) => {
            if (re.id === replyId) {
              return {
                ...re,
                replies: (re.replies || []).map((sub) => {
                  if (sub.id === subReplyId) {
                    const isLiked = !sub.isLikedByUser;
                    return {
                      ...sub,
                      isLikedByUser: isLiked,
                      likes: sub.likes + (isLiked ? 1 : -1)
                    };
                  }
                  return sub;
                })
              };
            }
            return re;
          })
        };
      }
      return th;
    });
    saveLiveThreads(updated);
  };

  const handleRepostSubReply = (threadId: string, replyId: string, subReplyId: string) => {
    const updated = threads.map((th) => {
      if (th.id === threadId) {
        return {
          ...th,
          replies: th.replies.map((re) => {
            if (re.id === replyId) {
              return {
                ...re,
                replies: (re.replies || []).map((sub) => {
                  if (sub.id === subReplyId) {
                    const isReposted = !sub.isRepostedByUser;
                    return {
                      ...sub,
                      isRepostedByUser: isReposted,
                      reposts: (sub.reposts || 0) + (isReposted ? 1 : -1)
                    };
                  }
                  return sub;
                })
              };
            }
            return re;
          })
        };
      }
      return th;
    });
    saveLiveThreads(updated);
  };

  // Scroll tracking state to auto-hide header on scroll-down and show on scroll-up
  const [showHeader, setShowHeader] = useState(true);
  const [isAtTop, setIsAtTop] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Update the logo size state smoothly on scroll
      if (currentScrollY <= 5) {
        setIsAtTop(true);
      } else {
        setIsAtTop(false);
      }
      
      // Maintain header as always visible as requested
      setShowHeader(true);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial invocation
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Create a new Thread from form
  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThreadContent.trim()) return;

    const mainThreadId = `th-user-${Date.now()}`;
    const userThread: ClubThread = {
      id: mainThreadId,
      author: currentUser,
      content: newThreadContent.trim(),
      image: newThreadImage.trim() ? newThreadImage.trim() : undefined,
      video: newThreadVideo.trim() ? newThreadVideo.trim() : undefined,
      gif: newThreadGif.trim() ? newThreadGif.trim() : undefined,
      sticker: newThreadSticker.trim() ? newThreadSticker.trim() : undefined,
      poll: newThreadPoll ? {
        question: newThreadPoll.question,
        options: newThreadPoll.options.map(opt => ({ text: opt.text, votes: opt.votes }))
      } : undefined,
      timestamp: "now",
      likes: 0,
      isLikedByUser: false,
      reposts: 0,
      isRepostedByUser: false,
      replies: []
    };

    const freshList = [userThread, ...threads];
    saveLiveThreads(freshList);
    
    const sentText = newThreadContent.trim();
    setNewThreadContent("");
    setNewThreadImage("");
    setNewThreadVideo("");
    setNewThreadSticker("");
    setNewThreadGif("");
    setNewThreadPoll(null);
    setActivePicker("none");
    setShowImageInput(false);
    setActiveTab("feed");

    // TRIGGER AI COMMUNITY REPLIES
    // Randomly assign one of our seeded responders to reply
    const responders = [STABLE_USERS.leo_dev, STABLE_USERS.sophia_thinking, STABLE_USERS.musa_ventures, STABLE_USERS.sara_creative];
    const pickedActor = responders[Math.floor(Math.random() * responders.length)];

    setIsBotTyping(pickedActor.username);

    // Simulate natural typing rhythm
    setTimeout(async () => {
      let finalAIResponseText = "";
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [{ role: "user", content: sentText }],
            roleType: "reply",
            contextThread: sentText
          })
        });

        if (response.ok) {
          const resJson = await response.json();
          finalAIResponseText = resJson.text;
        }
      } catch (err) {
        console.warn("API unavailable, falling back to smart simulation comments", err);
      }

      // Offline presets if API key not available or errored
      if (!finalAIResponseText || finalAIResponseText.includes("Welcome to JamiiSpace")) {
        const genericPresets = [
          `This is absolute key! Loving the perspective on this. Let's keep exploring these systems on JamiiSpace! ☕️🚀`,
          `Very interesting point, @JamiiSpace. Let's test the scaling latency if we deploy multiple proxy models for this!`,
          `Thought-provoking thread. Mirrors the exact paradigm shift we've been seeing across software architecture frameworks.`,
          `Count me in on this! Fully aligned with this creative strategy. Let's coordinate a quick call.`,
          `Incredible. Truly shows why building clean browser-setting compliant interfaces is the optimum design principle today. ⚡️`
        ];
        finalAIResponseText = genericPresets[Math.floor(Math.random() * genericPresets.length)];
      }

      const botReply: ClubReply = {
        id: `rep-bot-${Date.now()}`,
        author: pickedActor,
        content: finalAIResponseText,
        timestamp: "1s",
        likes: 1
      };

      // Append bot comment under our thread
      const withBotComment = freshList.map(t => {
        if (t.id === mainThreadId) {
          return {
            ...t,
            replies: [...t.replies, botReply]
          };
        }
        return t;
      });

      saveLiveThreads(withBotComment);
      setIsBotTyping(null);

      // Add to notifications
      const notifItem = {
        id: `notif-botreply-${Date.now()}`,
        type: "reply" as const,
        user: pickedActor,
        text: `replied to your thread: "${finalAIResponseText.substring(0, 30)}..."`,
        time: "now",
        linkId: mainThreadId
      };
      setNotifications(prev => [notifItem, ...prev]);

    }, 2800);
  };

  // User Follow state togglers
  const handleFollowToggle = (username: string) => {
    Object.keys(STABLE_USERS).forEach(key => {
      if (STABLE_USERS[key].username === username) {
        STABLE_USERS[key].isFollowing = !STABLE_USERS[key].isFollowing;
      }
    });
    // Force rerender
    setCurrentUser({ ...currentUser });
  };

  // Filtering users for the Search Tab
  const searchableUsers = Object.values(STABLE_USERS).filter(
    u => u.username !== currentUser.username &&
    (u.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
     u.username.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (!isLoggedIn) {
    return (
      <LoginPage
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          localStorage.setItem("jamiispace_me_v1", JSON.stringify(user));
          localStorage.setItem("jamiispace_logged_in_status_v1", "true");
          setIsLoggedIn(true);
          triggerToast(`Welcome ${user.displayName}! You logged in successfully. 🎉`);
        }}
        onBypass={() => {
          setIsLoggedIn(true);
        }}
      />
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans ${
      theme === "dark" ? "bg-[#000000] text-zinc-100" : "bg-[#FFFFFF] text-zinc-900"
    }`}>
      
      {/* Visual Ambient glow overlays */}
      <div className="absolute top-0 left-0 w-full h-[600px] pointer-events-none select-none overflow-hidden z-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-indigo-500/5 to-violet-500/5 blur-[120px] dark:opacity-40"></div>
      </div>

      {/* HEADER BAR (Minimal, Pure logo name, No static graphic logo) */}
      {activeTab === "feed" && (
        <header id="jamii-club-header" className="sticky top-0 z-40 backdrop-blur-md bg-white/85 dark:bg-black/80 transition-all duration-300">
          {/* Logo row with menu, centered logo and search */}
          <div className="max-w-2xl mx-auto px-4 h-12 flex items-center justify-between relative">
            {/* Top-left: Menu Button */}
            <button
              onClick={() => setShowMenuDrawer(true)}
              className="p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all cursor-pointer relative hover:scale-110 active:scale-95 flex items-center justify-center rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900"
              title="Orodha ya Menyu (Menu)"
            >
              <div className="flex flex-col gap-[5px] items-start justify-center w-5 h-5">
                <span className="h-[2px] bg-current w-5 rounded-full"></span>
                <span className="h-[2px] bg-current w-3.5 rounded-full"></span>
              </div>
            </button>

            {/* Top-center: Centered SVG Logo */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <button 
                onClick={() => {
                  setSelectedThreadId(null);
                  setActiveTab("feed");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }} 
                className="hover:opacity-85 transition-all cursor-pointer select-none flex items-center justify-center"
                title="Nyumbani"
              >
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  id="Bold" 
                  viewBox="0 0 24 24" 
                  style={{
                    transform: isRefreshing 
                      ? "none" 
                      : `scale(${1 + Math.min(pullDistance / 140, 0.45)})`,
                    transition: pullDistance > 0 ? "none" : "transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                  }}
                  className={`transition-all ease-in-out duration-300 ${
                    isRefreshing ? "animate-spin" : ""
                  } ${
                    isAtTop ? "w-[22px] h-[22px]" : "w-[17px] h-[17px]"
                  } text-[#000000] dark:text-[#ffffff] fill-current`}
                >
                  <path d="M20.463,7.713l-9.1-6.677A5.317,5.317,0,0,0,2.9,5.323V18.677a5.311,5.311,0,0,0,8.46,4.287l9.105-6.677a5.315,5.315,0,0,0,0-8.574Zm-1.774,6.155-9.1,6.677A2.317,2.317,0,0,1,5.9,18.677V5.323a2.276,2.276,0,0,1,1.27-2.066A2.328,2.328,0,0,1,8.223,3a2.3,2.3,0,0,1,1.362.455l9.1,6.677a2.316,2.316,0,0,1,0,3.736Z"/>
                </svg>
              </button>
            </div>

            {/* Top-right: Search Icon */}
            <button
              onClick={() => {
                setSelectedThreadId(null);
                setActiveTab("search");
              }}
              className="p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all cursor-pointer relative hover:scale-110 active:scale-95 flex items-center justify-center rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900"
              title="Tafuta (Search)"
            >
              <Icons.Search className="w-5 h-5" />
            </button>
          </div>
        </header>
      )}

      {/* STICKY TOP APP BAR FOR DETAILED SCREENS */}
      {["thread-detail", "comment-detail"].includes(activeTab) && selectedThreadId && (
        <header id="jamii-club-detail-header" className="sticky top-0 z-40 backdrop-blur-md bg-white/85 dark:bg-black/80 transition-all duration-300">
          <div className="max-w-2xl mx-auto px-4 h-12 flex items-center justify-center relative">
            <button
              onClick={() => {
                if (activeTab === "comment-detail") {
                  setSelectedReplyId(null);
                  setActiveTab("thread-detail");
                } else {
                  setSelectedThreadId(null);
                  setActiveTab("feed");
                }
              }}
              className="absolute left-4 p-2 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-xl transition-all cursor-pointer flex items-center justify-center border border-zinc-150 dark:border-zinc-850"
            >
              <Icons.ArrowLeft className="w-4 h-4" />
            </button>
            <h3 className="text-sm font-display font-bold text-zinc-900 dark:text-white">
              {activeTab === "comment-detail" ? "Replies" : "Post"}
            </h3>
          </div>
        </header>
      )}

      {/* PRIMARY APPLICATION PORT / FEED */}
      <main className="relative z-10 max-w-2xl mx-auto px-4 pt-4 pb-5">
        
        {/* BOTTOM NAVIGATION INPIRED BY NATIVE APPS */}
        {activeTab !== "create" && (
          <div id="threads-horizontal-dock" className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#000000]/95 backdrop-blur-lg py-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.03)] transition-colors">
            <div className="max-w-2xl mx-auto px-6 grid grid-cols-5 justify-items-center items-center font-sans">
              {[
                { id: "feed", label: "Home", icon: <Icons.Compass className="w-[26px] h-[26px]" /> },
                { id: "search", label: "Search", icon: <Icons.Search className="w-[26px] h-[26px]" /> },
                { id: "messages", label: "Messages", icon: <Icons.Send className="w-[23px] h-[23px]" /> },
                { id: "activity", label: "Activity", icon: <Icons.Heart className="w-[26px] h-[26px]" /> },
                { id: "profile", label: "Profile", icon: <Avatar user={currentUser} size="sm" /> },
              ].map((dockTab) => {
                const isTabActive = activeTab === dockTab.id;
                
                const isProfile = dockTab.id === "profile";
                const iconComponent = isProfile ? (
                  <div className={`p-0.5 rounded-full transition-all duration-300 ${
                    isTabActive
                      ? "ring-2 ring-zinc-900 dark:ring-white scale-110"
                      : "hover:ring-1 hover:ring-zinc-350 dark:hover:ring-zinc-650"
                  }`}>
                    <Avatar user={currentUser} size="sm" />
                  </div>
                ) : (
                  React.cloneElement(dockTab.icon as React.ReactElement, {
                    fill: isTabActive ? "currentColor" : "none"
                  })
                );

                return (
                  <button
                    key={dockTab.id}
                    id={`dock-tab-${dockTab.id}`}
                    onClick={() => {
                      if (dockTab.id === "feed") {
                        setSelectedThreadId(null);
                      }
                      setActiveTab(dockTab.id as TabType);
                      setInlineReplyActive(false);
                    }}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer relative hover:scale-110 active:scale-95 ${
                      isTabActive
                        ? "text-zinc-900 dark:text-white bg-zinc-100 dark:bg-zinc-900/60"
                        : "text-zinc-450 hover:text-zinc-950 dark:text-zinc-500 dark:hover:text-zinc-200"
                    }`}
                    title={dockTab.label}
                  >
                    {iconComponent}
                    {dockTab.id === "activity" && notifications.length > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse font-mono"></span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* FLOATING INDEPENDENT PLUS BUTTON UPANDE WA KULIA */}
        {activeTab !== "create" && (
          <div id="independent-floating-plus" className="fixed bottom-20 right-6 z-40 sm:right-[calc(50%-18rem)]">
            <button
              onClick={() => {
                setActiveTab("create");
              }}
              className={`w-12 h-12 rounded-full flex items-center justify-center cursor-pointer shadow-lg transition-all ${
                activeTab === "create"
                  ? "bg-indigo-600 text-white dark:bg-white dark:text-black scale-110"
                  : "bg-zinc-100 dark:bg-[#121215] text-zinc-900 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-850 hover:scale-105 active:scale-95"
              }`}
              title={(activeTab === "thread-detail" || activeTab === "comment-detail" || inlineReplyActive) ? "Andika Maoni / Jibu" : "Siri/Unda mpya (Post new Thread)"}
            >
              <div className="relative w-6 h-6 flex items-center justify-center">
                <motion.div
                  initial={false}
                  animate={{
                    opacity: (activeTab === "thread-detail" || activeTab === "comment-detail" || inlineReplyActive) ? 0 : 1,
                    rotate: (activeTab === "thread-detail" || activeTab === "comment-detail" || inlineReplyActive) ? 90 : 0,
                    scale: (activeTab === "thread-detail" || activeTab === "comment-detail" || inlineReplyActive) ? 0.3 : 1
                  }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="absolute inset-0 flex items-center justify-center text-current"
                >
                  <Icons.Plus className="w-6 h-6" />
                </motion.div>
                
                <motion.div
                  initial={false}
                  animate={{
                    opacity: (activeTab === "thread-detail" || activeTab === "comment-detail" || inlineReplyActive) ? 1 : 0,
                    rotate: (activeTab === "thread-detail" || activeTab === "comment-detail" || inlineReplyActive) ? 0 : -90,
                    scale: (activeTab === "thread-detail" || activeTab === "comment-detail" || inlineReplyActive) ? 1 : 0.3
                  }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="absolute inset-0 flex items-center justify-center text-current"
                >
                  <Icons.MessageCircle className="w-6 h-6" />
                </motion.div>
              </div>
            </button>
          </div>
        )}

        {/* INTERACTIVE COMPANION STATUS RING */}
        <AnimatePresence>
          {isBotTyping && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-xl flex items-center justify-between text-xs text-indigo-600 dark:text-indigo-400 font-display"
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></span>
                <span>Active reaction formulating... <strong>{isBotTyping}</strong> is crafting a comment reply!</span>
              </div>
              <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-indigo-400 animate-pulse">Drafting</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CONTAINER SWITCH CONTROLS */}
        <AnimatePresence mode="wait">
          
          {/* FEED VIEW */}
          {activeTab === "feed" && (
            <motion.div
              key="panel-feed"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="space-y-1"
            >
              {/* Quick top text input to write instant thread */}
              <div 
                onClick={() => setActiveTab("create")}
                className="w-full bg-white dark:bg-[#000000] rounded-2xl p-4 flex items-center gap-3.5 mb-3 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-950 transition-colors shadow-xs"
              >
                <Avatar user={currentUser} size="sm" />
                <span className="text-[#000000] dark:text-[#ffffff] text-base sm:text-lg font-bold font-sans flex-1 text-left">
                  What's on your mind?
                </span>
                <Icons.Image className="w-5 h-5 text-zinc-400 hover:text-zinc-650" />
              </div>

              {/* Live listing of threads */}
              {isLoading ? (
                <div id="posts-loading-skeleton" className="space-y-4">
                  {[1, 2, 3].map((val) => (
                    <div key={val} className="p-5 bg-white dark:bg-[#000000] border-b border-zinc-100 dark:border-zinc-900 space-y-3 animate-pulse">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex gap-2 items-center w-full">
                              <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md w-1/4" />
                              <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded-md w-1/6" />
                            </div>
                            <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded-md w-8" />
                          </div>
                          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md w-11/12 mt-2" />
                          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md w-5/6" />
                          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md w-2/3" />
                          <div className="flex gap-6 pt-3 mt-4">
                            <div className="h-5 bg-zinc-200 dark:bg-zinc-800 rounded-md w-12" />
                            <div className="h-5 bg-zinc-200 dark:bg-zinc-800 rounded-md w-12" />
                            <div className="h-5 bg-zinc-200 dark:bg-zinc-800 rounded-md w-12" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : threads.length === 0 ? (
                <div className="py-20 text-center space-y-3">
                  <Icons.Inbox className="w-12 h-12 text-zinc-450 mx-auto opacity-40 animate-pulse" />
                  <p className="text-sm text-zinc-400">No threads on the platform. Complete yours above!</p>
                </div>
              ) : (
                threads.map((thread) => (
                  <ThreadCard
                    key={thread.id}
                    thread={thread}
                    currentUser={currentUser}
                    onLike={handleLike}
                    onRepost={handleRepost}
                    onAddReply={handleAddReply}
                    onViewThread={(id) => {
                      setSelectedThreadId(id);
                      setActiveTab("thread-detail");
                    }}
                    onViewReply={(threadId, replyId) => {
                      setSelectedThreadId(threadId);
                      setSelectedReplyId(replyId);
                      setActiveTab("comment-detail");
                    }}
                    onReplyToggle={setInlineReplyActive}
                  />
                ))
              )}
            </motion.div>
          )}

          {/* SEARCH VIEW */}
          {activeTab === "search" && (
            <motion.div
              key="panel-search"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Sticky Container for Header & Search Input */}
              <div className={`sticky top-0 z-40 -mx-4 px-4 bg-white/95 dark:bg-[#000000]/95 backdrop-blur-md border-b border-zinc-150/80 dark:border-zinc-900/60 overflow-hidden transition-all duration-300 ease-in-out ${showHeader ? "h-24" : "h-[54px]"}`}>
                <div className={`transition-transform duration-300 ease-in-out ${showHeader ? "translate-y-0" : "-translate-y-11"}`}>
                  {/* Collapsible Search Title & Back button */}
                  <div className="flex items-center gap-3 h-11 pt-2 pb-1">
                    <button
                      onClick={() => setActiveTab("feed")}
                      className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-650 dark:text-zinc-400 transition-colors"
                    >
                      <Icons.ArrowLeft className="w-5 h-5" />
                    </button>
                    <h2 className="text-xl font-display font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
                      Search
                    </h2>
                  </div>

                  {/* Sticky input container */}
                  <div className="py-1.5 h-[54px]">
                    <div className="relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Query handles or display names..."
                        className="w-full text-sm px-4 py-2.5 pl-11 bg-zinc-50 dark:bg-zinc-900 border-0 rounded-xl focus:outline-none focus:ring-1 focus:ring-zinc-200 dark:focus:ring-zinc-805 text-zinc-900 dark:text-white transition-all shadow-sm"
                      />
                      <Icons.Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Creators Results List */}
              <div className="space-y-3.5 pt-1">
                {searchableUsers.map((user) => (
                  <div key={user.username} className="flex items-center justify-between p-4 bg-white dark:bg-[#000000] border border-zinc-100 dark:border-zinc-900 rounded-xl shadow-sm transition-colors hover:bg-zinc-50 dark:hover:bg-neutral-950/40">
                    <div className="flex items-center gap-3">
                      <Avatar user={user} size="md" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-bold text-sm tracking-tight text-zinc-900 dark:text-zinc-100">{user.displayName}</span>
                          {user.isVerified && <VerificationBadge className="w-4 h-4 text-blue-500 fill-blue-500" />}
                        </div>
                        <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono block mt-0.5">{user.username}</span>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-1 max-w-sm font-sans">{user.bio}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleFollowToggle(user.username)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold font-display cursor-pointer transition-all ${
                        user.isFollowing
                          ? "bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                          : "bg-black hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-black"
                      }`}
                    >
                      {user.isFollowing ? "Following" : "Follow"}
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "create" && (
            <motion.div
              key="panel-create"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Header at the very top, zero gap, NO bottom border */}
              <div className="-mx-4 -mt-4 bg-white dark:bg-black px-4 py-3 mb-4 flex items-center gap-3 sticky top-0 z-40">
                <button
                  type="button"
                  onClick={() => {
                    setNewThreadContent("");
                    setNewThreadImage("");
                    setNewThreadVideo("");
                    setNewThreadSticker("");
                    setNewThreadGif("");
                    setNewThreadPoll(null);
                    setActivePicker("none");
                    setShowImageInput(false);
                    setActiveTab("feed");
                  }}
                  className="p-2 -ml-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer text-zinc-700 dark:text-zinc-300 transition-colors"
                  title="Back"
                >
                  <Icons.ArrowLeft className="w-5 h-5 stroke-[2.5]" />
                </button>
                <h2 className="text-xl font-display font-black tracking-tight text-zinc-900 dark:text-white">
                  New thread
                </h2>
              </div>

              <form onSubmit={handleCreateThread} className="space-y-4 text-left">
                {/* Borderless input container, avatar and textarea in a single elegant row */}
                <div className="bg-white dark:bg-black p-0 space-y-4 shadow-none border-0 focus-within:border-0">
                  <div className="flex items-start gap-3 border-0">
                    <div className="pt-1.5 shrink-0">
                      <Avatar user={currentUser} size="sm" />
                    </div>
                    <div className="flex-1">
                      <textarea
                        value={newThreadContent}
                        onChange={(e) => setNewThreadContent(e.target.value)}
                        placeholder="What's on your mind?"
                        rows={3}
                        className="w-full text-base sm:text-lg bg-transparent border-0 outline-none resize-none placeholder-zinc-400 dark:placeholder-zinc-650 text-black dark:text-white font-bold font-sans focus:outline-none focus:ring-0 focus:border-0 py-1.5"
                        maxLength={400}
                      />
                    </div>
                  </div>
                </div>

                {/* Render Selected Attachments with close buttons */}
                {(newThreadImage || newThreadVideo || newThreadSticker || newThreadGif || newThreadPoll) && (
                  <div className="relative p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-150/60 dark:border-zinc-900/60 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setNewThreadImage("");
                        setNewThreadVideo("");
                        setNewThreadSticker("");
                        setNewThreadGif("");
                        setNewThreadPoll(null);
                      }}
                      className="absolute top-3 right-3 p-1.5 rounded-full bg-black/70 hover:bg-black text-white hover:scale-105 active:scale-95 transition-all cursor-pointer z-50"
                      title="Clear attachment"
                    >
                      <Icons.X className="w-4 h-4" />
                    </button>

                    {newThreadImage && (
                      <div className="relative rounded-xl overflow-hidden max-h-56 border border-zinc-200 dark:border-zinc-805">
                        <img src={newThreadImage} alt="Attached asset" className="w-full h-full object-cover" />
                      </div>
                    )}

                    {newThreadVideo && (
                      <div className="relative rounded-xl overflow-hidden max-h-56 bg-black border border-zinc-250 dark:border-zinc-850">
                        <video src={newThreadVideo} controls loop muted className="w-full h-full max-h-56 object-cover" />
                      </div>
                    )}

                    {newThreadSticker && (
                      <div className="flex justify-center p-2">
                        <img src={newThreadSticker} alt="Selected sticker" className="w-28 h-28 object-contain" />
                      </div>
                    )}

                    {newThreadGif && (
                      <div className="flex justify-center rounded-xl overflow-hidden border border-zinc-100 dark:border-zinc-900 bg-zinc-250/20 max-h-48 max-w-[260px] mx-auto">
                        <img src={newThreadGif} alt="Selected GIF" className="w-full h-auto object-cover max-h-48" />
                      </div>
                    )}

                    {newThreadPoll && (
                      <div className="p-3 bg-white dark:bg-black rounded-xl border border-zinc-150 dark:border-zinc-850 space-y-1.5 text-left">
                        <span className="text-[9px] uppercase tracking-wider font-mono font-bold text-indigo-500">
                          📊 Active Poll Created
                        </span>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                          {newThreadPoll.question}
                        </p>
                        <ul className="space-y-1 pl-1">
                          {newThreadPoll.options.map((o, idx) => (
                            <li key={idx} className="text-xs text-zinc-550 dark:text-zinc-400 pl-2.5 border-l border-zinc-200 dark:border-zinc-800 py-0.5">
                              {o.text}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-view card of picker if active */}
                {activePicker !== "none" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-900 rounded-2xl space-y-4"
                  >
                    {/* Header of Picker */}
                    <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-901 pb-2">
                      <span className="text-xs uppercase tracking-widest font-mono font-bold text-zinc-600 dark:text-zinc-400">
                        {activePicker === "media" ? "Choose Premium Photo or Video" : `Attach ${activePicker}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActivePicker("none")}
                        className="text-xs font-mono font-bold text-red-500 hover:text-red-600 cursor-pointer flex items-center gap-1"
                      >
                        Cancel <Icons.X className="w-3.5 h-3.5 animate-pulse" />
                      </button>
                    </div>

                    {activePicker === "media" && (
                      <MediaPickerView
                        onSelectPhoto={(url) => {
                          setNewThreadImage(url);
                          setNewThreadVideo("");
                          setNewThreadGif("");
                          setNewThreadSticker("");
                          setActivePicker("none");
                        }}
                        onSelectVideo={(url) => {
                          setNewThreadVideo(url);
                          setNewThreadImage("");
                          setNewThreadGif("");
                          setNewThreadSticker("");
                          setActivePicker("none");
                        }}
                      />
                    )}

                    {activePicker === "poll" && (
                      <PollCreatorView
                        onAttach={(poll) => {
                          setNewThreadPoll(poll);
                          setActivePicker("none");
                        }}
                      />
                    )}

                    {activePicker === "sticker" && (
                      <StickerPickerView
                        onSelect={(url) => {
                          setNewThreadSticker(url);
                          setNewThreadImage("");
                          setNewThreadVideo("");
                          setNewThreadGif("");
                          setActivePicker("none");
                        }}
                      />
                    )}

                    {activePicker === "gif" && (
                      <GifPickerView
                        onSelect={(url) => {
                          setNewThreadGif(url);
                          setNewThreadImage("");
                          setNewThreadVideo("");
                          setNewThreadSticker("");
                          setActivePicker("none");
                        }}
                      />
                    )}
                  </motion.div>
                )}

                {/* Professional Vertical List of media, polls, music, sticker, gif buttons */}
                <div className="flex flex-col gap-1.5 pt-1.5">
                  {[
                    { id: "media", label: "Media", icon: <Icons.Image className="w-4 h-4 text-zinc-550 dark:text-zinc-400" /> },
                    { id: "polls", label: "Polls", icon: <Icons.BarChart3 className="w-4 h-4 text-zinc-550 dark:text-zinc-400" /> },
                    { id: "music", label: "Music", icon: <Icons.Music className="w-4 h-4 text-zinc-550 dark:text-zinc-400" /> },
                    { id: "sticker", label: "Sticker", icon: <Icons.Smile className="w-4 h-4 text-zinc-550 dark:text-zinc-400" /> },
                    { id: "gif", label: "GIF", icon: <Icons.FileImage className="w-4 h-4 text-zinc-550 dark:text-zinc-400" /> },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.id === "music") {
                          triggerToast("Music sharing is unlocked! Ambient audio attached successfully.");
                          // Give a mock premium track
                          setNewThreadContent((prev) => prev.trim() + " 🎵 [Playing: Ambient Rain Lofi]");
                        } else {
                          setActivePicker(item.id as any);
                        }
                      }}
                      className="flex items-center gap-3 w-full py-2.5 px-3.5 bg-zinc-55/40 dark:bg-[#070708] hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all rounded-xl border border-zinc-100/70 dark:border-zinc-900/40 group cursor-pointer text-left"
                    >
                      <div className="flex items-center justify-center p-1.5 rounded-lg bg-white dark:bg-zinc-900 shadow-xs border border-zinc-100 dark:border-zinc-800 group-hover:scale-105 transition-all">
                        {item.icon}
                      </div>
                      <span className="text-xs sm:text-sm font-sans font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors">
                        {item.label}
                      </span>
                      <Icons.ChevronRight className="w-3.5 h-3.5 ml-auto text-zinc-350 dark:text-zinc-650 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  ))}
                </div>

                {/* Bottom centered Share / Post Button - slightly increased height */}
                <div className="flex justify-center pt-4 pb-2">
                  <button
                    type="submit"
                    disabled={!newThreadContent.trim() && !newThreadImage && !newThreadVideo && !newThreadSticker && !newThreadGif && !newThreadPoll}
                    className="w-full max-w-sm py-3 px-6 bg-zinc-950 dark:bg-zinc-50 text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-white disabled:bg-zinc-100 dark:disabled:bg-zinc-900 disabled:text-zinc-400 dark:disabled:text-zinc-600 rounded-full text-xs sm:text-sm font-bold font-display tracking-widest shadow-md hover:scale-[1.01] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Icons.Send className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* ACTIVITY (NOTIFICATIONS) VIEW */}
          {activeTab === "activity" && (
            <motion.div
              key="panel-activity"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-display font-extrabold tracking-tight">Activity Feed</h2>
                  <p className="text-xs text-zinc-400 dark:text-zinc-550 mt-1">Real-time interactions, mentions, and follow metrics.</p>
                </div>
                {notifications.length > 0 && (
                  <button
                    onClick={() => setNotifications([])}
                    className="text-[10px] font-mono font-bold uppercase tracking-widest text-red-500 hover:underline cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="py-20 text-center space-y-3">
                  <Icons.BellOff className="w-12 h-12 text-zinc-350 mx-auto opacity-40" />
                  <p className="text-sm text-zinc-400">All caught up! No active notifications.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        if (notif.linkId) {
                          setSelectedThreadId(notif.linkId);
                          setActiveTab("thread-detail");
                        } else {
                          setActiveTab("profile");
                        }
                      }}
                      className="flex items-start gap-3.5 p-4 bg-white dark:bg-[#000000] border border-zinc-100 dark:border-zinc-900 rounded-xl hover:border-zinc-250 dark:hover:border-zinc-805 cursor-pointer shadow-sm transition-all"
                    >
                      <div className="relative">
                        <Avatar user={notif.user} size="sm" />
                        <span className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-indigo-600 text-white border border-white dark:border-black">
                          {notif.type === 'follow' && <Icons.UserPlus className="w-2.5 h-2.5" />}
                          {notif.type === 'like' && <Icons.Heart className="w-2.5 h-2.5 fill-current" />}
                          {notif.type === 'reply' && <Icons.MessageCircle className="w-2.5 h-2.5" />}
                        </span>
                      </div>

                      <div className="flex-1">
                        <p className="text-xs sm:text-sm text-zinc-850 dark:text-zinc-205 leading-relaxed font-sans">
                          <strong className="font-semibold text-zinc-900 dark:text-white mr-1">{notif.user.displayName}</strong>
                          {notif.text}
                        </p>
                        <span className="text-[10px] font-mono text-zinc-405 mt-1 block">{notif.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}



          {/* DIRECT MESSAGES VIEW */}
          {activeTab === "messages" && (
            <motion.div
              key="panel-messages"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6 pb-20"
            >
              {selectedChatUserId ? (
                // Chat conversation screen
                (() => {
                  const chatUser = Object.values(STABLE_USERS).find((u) => u.username === "@" + selectedChatUserId || u.username === selectedChatUserId);
                  const chatMessages = chats[selectedChatUserId] || [];

                  return (
                    <div className="flex flex-col h-[calc(100vh-14rem)] bg-white dark:bg-[#000000] border border-zinc-100 dark:border-zinc-900 rounded-3xl overflow-hidden shadow-md font-sans">
                      {/* Active Chat Header */}
                      <div className="p-4 border-b border-zinc-100 dark:border-zinc-900 flex items-center gap-3 bg-zinc-50/50 dark:bg-zinc-950/20">
                        <button
                          onClick={() => setSelectedChatUserId(null)}
                          className="mr-1 p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer transition-colors"
                        >
                          <Icons.ArrowLeft className="w-5 h-5" />
                        </button>
                        <Avatar user={chatUser || STABLE_USERS.leo_dev} size="sm" />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-display font-bold truncate">
                            {chatUser ? chatUser.displayName : selectedChatUserId}
                          </h4>
                          <p className="text-[10px] text-emerald-500 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Online
                          </p>
                        </div>
                      </div>

                      {/* Chat Messages flow scrollable */}
                      <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col justify-end">
                        <div className="space-y-3 overflow-y-auto pr-1">
                          {chatMessages.length === 0 ? (
                            <p className="text-center text-xs text-zinc-400 py-10">Anzisha mazungumzo mapya ya siri...</p>
                          ) : (
                            chatMessages.map((msg) => {
                              const isMe = msg.sender === "me";
                              return (
                                <div
                                  key={msg.id}
                                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                                >
                                  <div
                                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-sans ${
                                      isMe
                                        ? "bg-indigo-600 text-white rounded-br-none"
                                        : "bg-zinc-100 dark:bg-[#121215] border border-zinc-200/50 dark:border-zinc-850/70 rounded-bl-none text-zinc-900 dark:text-zinc-200"
                                    }`}
                                  >
                                    <p className="leading-relaxed break-words">{msg.text}</p>
                                    <span
                                      className={`text-[8px] sm:text-[9px] font-mono mt-1 block text-right opacity-60 ${
                                        isMe ? "text-white/80" : "text-zinc-550"
                                      }`}
                                    >
                                      {msg.timestamp}
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* Chat Message Input form */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!newDirectMessageText.trim()) return;

                          const newMsg = {
                            id: `direct-msg-${Date.now()}`,
                            sender: "me" as const,
                            text: newDirectMessageText.trim(),
                            timestamp: "Now",
                          };

                          const userChatHistory = chats[selectedChatUserId] || [];
                          const updatedChats = {
                            ...chats,
                            [selectedChatUserId]: [...userChatHistory, newMsg],
                          };
                          setChats(updatedChats);
                          setNewDirectMessageText("");

                          // Simulate smart proxy response delay
                          setTimeout(() => {
                            const responses = [
                              "Safi sana! Nitakutafuta fika.",
                              "Nimekusoma vizuri, ngoja nifanye hivi kwanza.",
                              "Hakika we ni mtaalamu. Tuwasiliane kesho asubuhi.",
                              "Nipo poa, mambo vipi?",
                            ];
                            const randomAns = responses[Math.floor(Math.random() * responses.length)];
                            const botReply = {
                              id: `direct-msg-${Date.now() + 1}`,
                              sender: "them" as const,
                              text: randomAns,
                              timestamp: "Just now",
                            };
                            setChats((prev) => ({
                              ...prev,
                              [selectedChatUserId]: [...(prev[selectedChatUserId] || []), botReply],
                            }));
                            triggerToast("Umejibiwa ujumbe!");
                          }, 1500);
                        }}
                        className="p-3 border-t border-zinc-150 dark:border-zinc-900 flex items-center gap-2 bg-zinc-50/50 dark:bg-zinc-950/20"
                      >
                        <input
                          type="text"
                          value={newDirectMessageText}
                          onChange={(e) => setNewDirectMessageText(e.target.value)}
                          placeholder="Andika ujumbe wako..."
                          className="flex-1 bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-850 rounded-xl px-4 py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-900 dark:text-white"
                        />
                        <button
                          type="submit"
                          className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 shrink-0"
                        >
                          <Icons.Send className="w-4 h-4 -rotate-12 translate-x-0.5" />
                        </button>
                      </form>
                    </div>
                  );
                })()
              ) : (
                // List of active chats view
                <div className="flex flex-col gap-6">
                  <div>
                    <h2 className="text-xl font-display font-extrabold tracking-tight">Vibrations & Chats</h2>
                    <p className="text-xs text-zinc-400 dark:text-zinc-550 mt-1">Soga salama ya faragha na wanachama wenzako mtandaoni.</p>
                  </div>

                  <div className="space-y-3">
                    {Object.values(STABLE_USERS)
                      .filter((u) => u.username !== currentUser.username)
                      .map((u) => {
                        const userKey = u.username.replace("@", "");
                        const listMessages = chats[userKey] || [];
                        const lastMsg = listMessages[listMessages.length - 1];

                        return (
                          <div
                            key={u.username}
                            onClick={() => setSelectedChatUserId(userKey)}
                            className="flex items-center gap-3.5 p-4 bg-white dark:bg-[#000000] border border-zinc-100 dark:border-zinc-900 rounded-2xl hover:border-zinc-250 dark:hover:border-zinc-800 cursor-pointer shadow-sm transition-all relative group"
                          >
                            <div className="relative">
                              <Avatar user={u} size="md" />
                              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-black animate-pulse"></span>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-display font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-500 transition-colors">
                                    {u.displayName}
                                  </span>
                                  {u.isVerified && (
                                    <Icons.BadgeCheck className="w-3.5 h-3.5 text-blue-500 fill-blue-500" />
                                  )}
                                </div>
                                <span className="text-[10px] text-zinc-400 font-mono">
                                  {lastMsg ? lastMsg.timestamp : ""}
                                </span>
                              </div>

                              <p className="text-xs text-zinc-400 dark:text-zinc-500 font-mono mt-0.5 truncate">
                                {u.username}
                              </p>

                              <p className="text-xs sm:text-sm text-zinc-650 dark:text-zinc-400 truncate mt-2 font-display">
                                {lastMsg ? lastMsg.text : "Hakuna mazungumzo bado, soga sasa."}
                              </p>
                            </div>

                            <div className="p-1 text-zinc-350 dark:text-zinc-700 hover:text-zinc-650 dark:hover:text-zinc-400 transition-all shrink-0">
                              <Icons.ChevronRight className="w-5 h-5" />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* PROFILE VIEW */}
          {activeTab === "profile" && (
            <motion.div
              key="panel-profile"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6"
            >
              {/* Custom Profile Section Header */}
              <div id="profile-custom-header" className="sticky top-0 z-30 flex items-center justify-between h-12 border-b border-zinc-100 dark:border-zinc-900 bg-white/95 dark:bg-[#000000]/95 backdrop-blur px-1.5 -mx-4 mb-4 transition-all">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setActiveTab("feed")}
                    className="p-2 text-zinc-450 dark:text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-200 transition-colors"
                  >
                    <Icons.ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="text-left font-sans">
                    <div className="flex items-center gap-1">
                      <span className="font-extrabold text-sm text-zinc-850 dark:text-zinc-205">{currentUser.displayName}</span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400 block -mt-0.5">
                      {threads.filter(t => t.author.username === currentUser.username || t.author.username === "@JamiiSpace").length} threads
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 relative">
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(`https://jamiispace.com/user/${currentUser.username}`);
                      triggerToast("Profile link copied!");
                    }}
                    className="p-2 text-zinc-450 dark:text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    title="Copy Profile Link"
                  >
                    <Icons.Share2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="p-2 text-zinc-450 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                    title="More Settings"
                  >
                    <Icons.MoreHorizontal className="w-5 h-5" />
                  </button>

                  {/* Modern Threads-style Context Menu */}
                  {showProfileMenu && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)} />
                      <div className="absolute right-0 top-10 w-48 bg-white/95 dark:bg-zinc-950/95 backdrop-blur border border-zinc-150 dark:border-zinc-850 rounded-2xl shadow-xl py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                        <button 
                          onClick={() => {
                            setShowProfileMenu(false);
                            openEditModal();
                          }}
                          className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors flex items-center gap-2"
                        >
                          <Icons.UserRoundPen className="w-3.5 h-3.5" />
                          Edit Profile
                        </button>
                        <button 
                          onClick={() => {
                            setShowProfileMenu(false);
                            navigator.clipboard.writeText(`https://jamiispace.com/user/${currentUser.username}`);
                            triggerToast("Profile link copied!");
                          }}
                          className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors flex items-center gap-2"
                        >
                          <Icons.Share2 className="w-3.5 h-3.5" />
                          Copy Profile Link
                        </button>
                        <button 
                          onClick={() => {
                            setShowProfileMenu(false);
                            setTheme(theme === "dark" ? "light" : "dark");
                          }}
                          className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors flex items-center gap-2 border-t border-zinc-100 dark:border-zinc-900"
                        >
                          {theme === "dark" ? <Icons.Sun className="w-3.5 h-3.5" /> : <Icons.Moon className="w-3.5 h-3.5" />}
                          {theme === "dark" ? "Light Mode" : "Dark Mode"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Modern Cover Image/Banner Backdrop - Transparent and Full Width */}
              <div className="relative overflow-hidden bg-transparent transition-all pb-1">
                <div className="h-28 sm:h-32 bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 relative flex items-end justify-between px-6 pb-2 overflow-hidden select-none rounded-2xl">
                  <div className="absolute inset-0 bg-black/10"></div>
                  {/* Decorative subtle patterns */}
                  <div className="absolute -top-10 -right-6 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                  <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-cyan-400/20 rounded-full blur-2xl"></div>
                  <span className="relative text-[10px] uppercase font-bold tracking-widest text-white/70 font-mono bg-black/20 px-2.5 py-1 rounded-full backdrop-blur-sm border border-white/10">
                    JamiiSpace Standard
                  </span>
                </div>

                {/* Profile Avatar Overlap */}
                <div className="px-5 -mt-10 sm:-mt-12 flex items-end justify-between gap-3 relative z-10">
                  <div className="relative group p-1 bg-white dark:bg-[#000000] rounded-full ring-2 ring-zinc-100 dark:ring-zinc-900">
                    <Avatar user={currentUser} size="xl" />
                    <span className="absolute bottom-1 right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-black animate-pulse"></span>
                  </div>
                  <button 
                    onClick={openEditModal}
                    className="mb-1 py-1.5 px-3.5 text-xs font-bold tracking-tight rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 text-zinc-800 dark:text-zinc-200 transition-all flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Icons.UserRoundPen className="w-3.5 h-3.5 text-zinc-400" />
                    Edit Profile
                  </button>
                </div>

                {/* Bio, metadata, and description details */}
                <div className="mt-2 px-5 text-left">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[#18181b] dark:text-white leading-none">
                        {currentUser.displayName}
                      </h2>
                      {currentUser.isVerified && (
                        <Icons.BadgeCheck className="w-5 h-5 text-indigo-500 fill-indigo-500/10" />
                      )}
                    </div>
                    <span className="text-xs sm:text-sm text-zinc-400 dark:text-zinc-500 font-sans font-medium block mt-1">
                      {currentUser.username}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-300 leading-relaxed font-sans font-medium whitespace-pre-wrap mt-2">
                    {currentUser.bio || "No biography added yet. Click edit profile to tell the community about yourself."}
                  </p>

                  {/* Followers, Following and Likes Row */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans text-zinc-400 dark:text-zinc-500 mt-2">
                    <span className="hover:underline cursor-pointer">
                      <strong className="text-zinc-850 dark:text-zinc-200 font-bold">{currentUser.followers}</strong> followers
                    </span>
                    <span className="text-zinc-300 dark:text-zinc-800">•</span>
                    <span className="hover:underline cursor-pointer">
                      <strong className="text-zinc-850 dark:text-zinc-200 font-bold">184</strong> following
                    </span>
                    <span className="text-zinc-300 dark:text-zinc-800">•</span>
                    <span>
                      <strong className="text-zinc-850 dark:text-zinc-200 font-bold">4.8k</strong> likes
                    </span>
                  </div>
                </div>
              </div>

              {/* Nested Profile Navigation Tabs - Under English locale */}
              <div id="nested-profile-nav" className="flex border-b border-zinc-150 dark:border-zinc-900 w-full mt-2">
                {[
                  { id: "posts" as const, label: "Threads", count: null },
                  { id: "replies" as const, label: "Replies", count: null },
                  { id: "reels" as const, label: "Reels", count: null },
                ].map((nt) => {
                  const isSubActive = profileSubTab === nt.id;
                  return (
                    <button
                      key={nt.id}
                      onClick={() => setProfileSubTab(nt.id)}
                      className={`flex-1 py-3 text-center text-xs font-bold transition-all relative border-b-2 cursor-pointer ${
                        isSubActive
                          ? "border-zinc-900 dark:border-white text-zinc-900 dark:text-white"
                          : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-250"
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        <span>{nt.label}</span>
                        {nt.count !== null && (
                          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono leading-none ${
                            isSubActive ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950" : "bg-zinc-100 text-zinc-400 dark:bg-zinc-900"
                          }`}>
                            {nt.count}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Tab Outputs rendering */}
              <div className="space-y-4">
                {profileSubTab === "posts" && (
                  <div className="space-y-1">
                    {threads.filter(t => t.author.username === currentUser.username || t.author.username === "@JamiiSpace").length === 0 ? (
                      <div className="py-16 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-center space-y-3">
                        <Icons.Sparkles className="w-8 h-8 text-indigo-400 mx-auto opacity-40 animate-pulse" />
                        <p className="text-xs text-zinc-450 max-w-sm mx-auto px-4">
                          You haven't posted any threads yet. Tap the write icon or "+" to start a new discussion!
                        </p>
                      </div>
                    ) : (
                      threads.filter(t => t.author.username === currentUser.username || t.author.username === "@JamiiSpace").map(thread => (
                        <ThreadCard
                          key={thread.id}
                          thread={thread}
                          currentUser={currentUser}
                          onLike={handleLike}
                          onRepost={handleRepost}
                          onAddReply={handleAddReply}
                          onViewThread={(id) => {
                            setSelectedThreadId(id);
                            setActiveTab("thread-detail");
                          }}
                          onViewReply={(threadId, replyId) => {
                            setSelectedThreadId(threadId);
                            setSelectedReplyId(replyId);
                            setActiveTab("comment-detail");
                          }}
                          onReplyToggle={setInlineReplyActive}
                        />
                      ))
                    )}
                  </div>
                )}

                {profileSubTab === "replies" && (
                  <div className="space-y-3.5 text-left">
                    {(() => {
                      const myReplies = threads.flatMap(t => 
                        t.replies.filter(r => r.author.username === currentUser.username || r.author.username === "@JamiiSpace")
                          .map(r => ({ ...r, parentThread: t }))
                      );
                      if (myReplies.length === 0) {
                        return (
                          <div className="py-16 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-center space-y-3">
                            <Icons.MessageSquareDashed className="w-8 h-8 text-zinc-350 mx-auto opacity-40" />
                            <p className="text-xs text-zinc-455">You haven't replied to any thread yet. Your comments will show here.</p>
                          </div>
                        );
                      }
                      return myReplies.map((reply) => (
                        <div 
                          key={reply.id}
                          onClick={() => {
                            setSelectedThreadId(reply.parentThread.id);
                            setActiveTab("thread-detail");
                          }}
                          className="p-4 bg-white dark:bg-[#000000] border border-zinc-100 dark:border-zinc-900 rounded-xl hover:border-indigo-500/30 cursor-pointer shadow-sm transition-all space-y-2.5 group"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] font-bold text-zinc-450 dark:text-zinc-500">Replied to</span>
                              <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                                {reply.parentThread.author.displayName}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-zinc-400 group-hover:text-indigo-500 transition-colors">View thread &rarr;</span>
                          </div>
                          <p className="text-sm text-zinc-800 dark:text-zinc-200 font-sans italic pl-2.5 border-l-2 border-indigo-500/40">
                            "{renderStyledText(reply.content)}"
                          </p>
                          <span className="text-[9px] font-mono text-zinc-400 block">{reply.timestamp}</span>
                        </div>
                      ));
                    })()}
                  </div>
                )}

                {profileSubTab === "reels" && (
                  <div className="py-16 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-center space-y-3">
                    <Icons.Clapperboard className="w-8 h-8 text-zinc-350 mx-auto opacity-40" />
                    <p className="text-xs text-zinc-450 font-sans">You haven't posted any reels yet.</p>
                  </div>
                )}
              </div>

              {/* Toast Messages inline rendering */}
              <AnimatePresence>
                {toastMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 py-2.5 px-4 bg-zinc-950 text-white dark:bg-white dark:text-black rounded-xl text-xs font-bold shadow-xl flex items-center gap-2"
                  >
                    <Icons.CheckCircle className="w-4 h-4 text-emerald-500" />
                    <span>{toastMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Profile Editor Modal rendering */}
              <AnimatePresence>
                {showEditProfileModal && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                  >
                    <motion.div 
                      initial={{ scale: 0.95, y: 15 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.95, y: 15 }}
                      className="w-full max-w-md bg-white dark:bg-[#0c0c0e] border border-zinc-205 dark:border-zinc-850 rounded-2xl overflow-hidden shadow-2xl text-left"
                    >
                      <div className="p-5 border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-between">
                        <div>
                          <h3 className="font-display font-extrabold text-base text-zinc-900 dark:text-white">Hariri Profaili</h3>
                          <p className="text-[10px] text-zinc-450 font-mono font-medium">Boresha muonekano wako kwenye klabu</p>
                        </div>
                        <button 
                          onClick={() => setShowEditProfileModal(false)}
                          className="p-1 px-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-400 hover:text-zinc-750 dark:hover:text-zinc-200 transition-colors"
                        >
                          <Icons.X className="w-5 h-5" />
                        </button>
                      </div>

                      <form onSubmit={handleUpdateProfile} className="p-5 space-y-4">
                        <div className="space-y-1">
                          <label className="text-xs font-mono font-bold text-zinc-450 block">Jina Likaloonekana (Display Name)</label>
                          <input 
                            type="text"
                            required
                            value={editDisplayName}
                            onChange={(e) => setEditDisplayName(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-850 bg-zinc-50 dark:bg-black text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            placeholder="Andika jina lakov"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-mono font-bold text-zinc-450 block">Jina la Mtumiaji (Username)</label>
                          <input 
                            type="text"
                            required
                            value={editUsername}
                            onChange={(e) => setEditUsername(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-850 bg-zinc-50 dark:bg-black text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                            placeholder="@jina_lako"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-mono font-bold text-zinc-450 block">Wasifu wa Maisha (Biography)</label>
                          <textarea 
                            rows={3}
                            value={editBio}
                            onChange={(e) => setEditBio(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-850 bg-zinc-50 dark:bg-black text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans resize-none"
                            placeholder="Andika machache kukuhusu..."
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-mono font-bold text-zinc-450 block">Rangi ya Avatar</label>
                          <div className="flex flex-wrap gap-2.5">
                            {[
                              { class: "bg-indigo-500 text-white", name: "Indigo" },
                              { class: "bg-blue-600 text-white", name: "Bluu" },
                              { class: "bg-amber-600 text-white", name: "Shaba" },
                              { class: "bg-emerald-600 text-white", name: "Zumaridi" },
                              { class: "bg-purple-600 text-white", name: "Zambarau" },
                              { class: "bg-pink-600 text-white", name: "Pinki" },
                              { class: "bg-zinc-800 text-white", name: "Slate" },
                            ].map((colorOpt) => (
                              <button
                                key={colorOpt.class}
                                type="button"
                                onClick={() => setEditAvatarColor(colorOpt.class)}
                                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                                  editAvatarColor === colorOpt.class
                                    ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 font-bold"
                                    : "border-zinc-200 dark:border-zinc-850 bg-white dark:bg-[#000000] text-zinc-450"
                                }`}
                              >
                                <div className="flex items-center gap-1">
                                  <span className={`w-2.5 h-2.5 rounded-full ${colorOpt.class}`}></span>
                                  <span>{colorOpt.name}</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="pt-2 flex gap-3.5">
                          <button
                            type="button"
                            onClick={() => setShowEditProfileModal(false)}
                            className="flex-1 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors text-xs font-bold text-zinc-500"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors text-xs font-semibold shadow-md active:scale-95"
                          >
                            Save Change
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* POST THREAD DETAILS VIEW (Comments & Replies focus) */}
          {activeTab === "thread-detail" && selectedThreadId && (
            <motion.div
              key="panel-thread-detail"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4 text-left"
            >
              {/* Original thread card rendered in detail */}
              {(() => {
                const thread = threads.find(t => t.id === selectedThreadId);
                if (!thread) {
                  return (
                    <div className="py-12 text-center text-zinc-400">
                      Thread not found or has been processed into cold archives.
                    </div>
                  );
                }
                return (
                  <div>
                    <ThreadCard
                      thread={thread}
                      currentUser={currentUser}
                      onLike={handleLike}
                      onRepost={handleRepost}
                      onAddReply={handleAddReply}
                      onViewReply={(threadId, replyId) => {
                        setSelectedThreadId(threadId);
                        setSelectedReplyId(replyId);
                        setActiveTab("comment-detail");
                      }}
                      isDetailedView={true}
                      onReplyToggle={setInlineReplyActive}
                    />
                  </div>
                );
              })()}
            </motion.div>
          )}

          {/* COMMENT / REPLY DETAILS VIEW (Nested Replies focus) */}
          {activeTab === "comment-detail" && selectedThreadId && selectedReplyId && (
            <motion.div
              key="panel-comment-detail"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4 text-left"
            >
              {(() => {
                const thread = threads.find(t => t.id === selectedThreadId);
                const reply = thread?.replies.find(r => r.id === selectedReplyId);
                if (!thread || !reply) {
                  return (
                    <div className="py-12 text-center text-zinc-400">
                      Haijawahi kupatikana au imefutwa.
                    </div>
                  );
                }
                
                return (
                  <div className="space-y-4 pb-10">
                    {/* Focused Parent Comment Card (styled exactly like Post detail card) */}
                    <div className="w-full bg-white dark:bg-[#000000] py-5 transition-colors">
                      <div className="flex gap-4 relative">
                        <Avatar user={reply.author} size="md" />
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="font-display font-bold text-sm text-zinc-900 dark:text-zinc-100 hover:underline cursor-pointer">
                                {reply.author.displayName}
                              </span>
                              <span className="text-xs text-zinc-400 dark:text-zinc-500 hover:underline">
                                {reply.author.username}
                              </span>
                              {reply.author.isVerified && (
                                <VerificationBadge className="w-4 h-4 text-blue-500 fill-blue-500" />
                              )}
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono">
                                {reply.timestamp || "now"}
                              </span>
                              <button className="text-zinc-350 hover:text-zinc-650 dark:text-zinc-700 dark:hover:text-zinc-400 cursor-pointer">
                                <Icons.MoreHorizontal className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          
                          <p className="text-[14px] leading-relaxed text-zinc-800 dark:text-zinc-200 break-words font-sans whitespace-pre-wrap">
                            {renderStyledText(reply.content)}
                          </p>

                          {/* Image Attachment or No Placeholder */}
                          {(reply as any).image ? (
                            <div className="mt-2.5 overflow-hidden rounded-xl border border-zinc-200/60 dark:border-zinc-800/80 transition-all max-h-[350px]">
                              <img 
                                src={(reply as any).image} 
                                alt="Reply attachment" 
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover" 
                              />
                            </div>
                          ) : null}

                          {/* Comment Action Buttons (Exactly like Post/Comment, no green accents) */}
                          <div className="flex items-center gap-4 pt-1">
                            <button
                              onClick={() => handleLikeReply(thread.id, reply.id)}
                              className={`flex items-center gap-1.5 group cursor-pointer transition-colors ${
                                reply.isLikedByUser
                                  ? "text-red-500 font-semibold"
                                  : "text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-500"
                              }`}
                            >
                              <Icons.Heart
                                className={`w-[18px] h-[18px] transition-transform group-active:scale-125 ${
                                  reply.isLikedByUser ? "fill-red-500 text-red-500" : ""
                                }`}
                              />
                              <SmoothCount count={reply.likes} />
                            </button>

                            <button
                              className="flex items-center gap-1.5 text-zinc-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-400 group cursor-pointer"
                            >
                              <Icons.MessageCircle className="w-[18px] h-[18px]" />
                              <SmoothCount count={(reply.replies || []).length} />
                            </button>

                            <button
                              onClick={() => handleRepostReply(thread.id, reply.id)}
                              className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                                reply.isRepostedByUser
                                  ? "text-indigo-500 font-semibold"
                                  : "text-zinc-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-405"
                              }`}
                            >
                              <CircularRepostIcon className="w-[18px] h-[18px]" />
                              <SmoothCount count={reply.reposts || 0} />
                            </button>

                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(`https://jamiispace.com/thread/${thread.id}/reply/${reply.id}`);
                              }}
                              className="text-zinc-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-400 cursor-pointer"
                              title="Copy link"
                            >
                              <Icons.Send className="w-[18px] h-[18px]" />
                            </button>

                            {/* Highlights analytics button (Far-right) */}
                            <button
                              className="flex items-center gap-1 text-zinc-400 dark:text-zinc-500 hover:text-sky-500 dark:hover:text-sky-400 cursor-pointer ml-auto transition-colors border-0 p-0 focus:outline-none"
                              title="Views"
                            >
                              <Icons.BarChart2 className="w-[18px] h-[18px]" />
                              <SmoothCount count={reply.views || 45} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Sub-replies section list */}
                    <div className="space-y-4">
                      {reply.replies && reply.replies.map((subReply) => (
                        <div key={subReply.id} className="flex gap-3 items-start pt-3 border-t border-zinc-100 dark:border-[#0f0f0f]">
                          <Avatar user={subReply.author} size="sm" />
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="font-display font-bold text-xs text-zinc-900 dark:text-zinc-200">
                                  {subReply.author.displayName}
                                </span>
                                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono">
                                  {subReply.author.username}
                                </span>
                                {subReply.author.isVerified && (
                                  <VerificationBadge className="w-3 h-3 text-blue-500 fill-blue-500" />
                                )}
                              </div>
                              
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono">
                                  {subReply.timestamp || "now"}
                                </span>
                                <button className="text-zinc-350 hover:text-zinc-500 dark:text-zinc-700 dark:hover:text-zinc-400 cursor-pointer">
                                  <Icons.MoreHorizontal className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="text-[13px] text-zinc-750 dark:text-zinc-350 leading-relaxed font-sans break-words whitespace-pre-wrap">
                              {renderStyledText(subReply.content)}
                            </p>

                            {/* Image Attachment on nested replies */}
                            {(subReply as any).image ? (
                              <div className="mt-2 overflow-hidden rounded-xl border border-zinc-200/50 dark:border-zinc-800/80 transition-all max-h-[250px]">
                                <img 
                                  src={(subReply as any).image} 
                                  alt="Nested attachment" 
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover" 
                                />
                              </div>
                            ) : null}

                            {/* Nested replies action buttons, no green accents */}
                            <div className="flex items-center gap-4 pt-1.5 mt-1">
                              <button
                                onClick={() => handleLikeSubReply(thread.id, reply.id, subReply.id)}
                                className={`flex items-center gap-1.5 group cursor-pointer transition-colors ${
                                  subReply.isLikedByUser
                                    ? "text-red-500 font-semibold"
                                    : "text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-500"
                                }`}
                              >
                                <Icons.Heart
                                  className={`w-[16px] h-[16px] transition-transform group-active:scale-125 ${
                                    subReply.isLikedByUser ? "fill-red-500 text-red-500" : ""
                                  }`}
                                />
                                <SmoothCount count={subReply.likes} />
                              </button>

                              <button
                                className="flex items-center gap-1.5 text-zinc-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-400 group cursor-pointer"
                              >
                                <Icons.MessageCircle className="w-[16px] h-[16px]" />
                                <SmoothCount count={0} />
                              </button>

                              <button
                                onClick={() => handleRepostSubReply(thread.id, reply.id, subReply.id)}
                                className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                                  subReply.isRepostedByUser
                                    ? "text-indigo-500 font-semibold"
                                    : "text-zinc-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-500"
                                }`}
                              >
                                <CircularRepostIcon className="w-[16px] h-[16px]" />
                                <SmoothCount count={subReply.reposts || 0} />
                              </button>

                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(`https://jamiispace.com/thread/${thread.id}/reply/${reply.id}/sub/${subReply.id}`);
                                }}
                                className="text-zinc-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-400 cursor-pointer"
                                title="Copy link"
                              >
                                <Icons.Send className="w-[16px] h-[16px]" />
                              </button>

                              {/* Highlights analytics button (Far-right) */}
                              <button
                                className="flex items-center gap-1 text-zinc-400 dark:text-zinc-500 hover:text-sky-500 dark:hover:text-sky-400 cursor-pointer ml-auto transition-colors border-0 p-0 focus:outline-none"
                                title="Views"
                              >
                                <Icons.BarChart2 className="w-[16px] h-[16px]" />
                                <SmoothCount count={subReply.views || 15} />
                              </button>
                            </div>

                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}

          {/* DYNAMIC DOCUMENT SLIDES (ABOUT, PRIVACY, TERMS, CONTACT) */}
          {["about", "privacy", "terms", "contact"].includes(activeTab) && (
            <motion.div
              key="panel-document"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* Document rendering wrapper */}
              {(() => {
                const docKey = activeTab as 'about' | 'privacy' | 'terms' | 'contact';
                const content = LEGAL_PAGES[docKey];
                return (
                  <div className="bg-white dark:bg-black border border-zinc-205 dark:border-zinc-850 rounded-2xl p-6 lg:p-8 space-y-6 shadow-md text-left">
                    <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-indigo-500 tracking-widest font-mono">legal document</span>
                        <h2 className="text-2xl font-display font-extrabold text-zinc-900 dark:text-white mt-0.5">{content.title}</h2>
                      </div>
                      <button
                        onClick={() => setActiveTab("feed")}
                        className="p-1 px-2 text-xs font-bold bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-500 rounded-lg cursor-pointer"
                      >
                        Back Feed
                      </button>
                    </div>

                    <p className="text-sm font-semibold italic text-zinc-700 dark:text-zinc-200 leading-relaxed font-sans">{content.tagline}</p>
                    <p className="text-xs sm:text-sm text-zinc-550 dark:text-zinc-350 leading-relaxed font-sans font-medium whitespace-pre-wrap">{content.text}</p>

                    {/* Meta data parameters for contact page */}
                    {docKey === 'contact' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-zinc-100 dark:border-zinc-900">
                        <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-xl">
                          <span className="text-[9px] uppercase font-bold text-zinc-400 block font-mono">direct inquiries</span>
                          <span className="text-xs font-bold text-indigo-500 dark:text-indigo-400 mt-1 block">{LEGAL_PAGES.contact.email}</span>
                        </div>
                        <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-xl">
                          <span className="text-[9px] uppercase font-bold text-zinc-400 block font-mono">hq coordinate</span>
                          <span className="text-xs text-zinc-655 dark:text-zinc-350 mt-1 block">{LEGAL_PAGES.contact.hq}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* BOTTOM NAV SPACING ACCENTS */}
      <div className="h-5 sm:h-5"></div>

      {/* SIDE DRAWER MENU (Menu ya Kisasa) */}
      <AnimatePresence>
        {showMenuDrawer && (
          <div className="fixed inset-0 z-50 flex overflow-hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMenuDrawer(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="relative w-full max-w-xs bg-white dark:bg-[#000000] border-r border-zinc-150 dark:border-zinc-900 h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto z-10"
            >
              <div>
                {/* Header of Drawer */}
                <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-5">
                  <div className="flex items-center gap-2.5">
                    {/* SVG Logo */}
                    <svg xmlns="http://www.w3.org/2000/svg" id="Bold" viewBox="0 0 24 24" className="w-[18px] h-[18px] text-zinc-900 dark:text-white fill-current">
                      <path d="M20.463,7.713l-9.1-6.677A5.317,5.317,0,0,0,2.9,5.323V18.677a5.311,5.311,0,0,0,8.46,4.287l9.105-6.677a5.315,5.315,0,0,0,0-8.574Zm-1.774,6.155-9.1,6.677A2.317,2.317,0,0,1,5.9,18.677V5.323a2.276,2.276,0,0,1,1.27-2.066A2.328,2.328,0,0,1,8.223,3a2.3,2.3,0,0,1,1.362.455l9.1,6.677a2.316,2.316,0,0,1,0,3.736Z"/>
                    </svg>
                    <span className="font-display font-extrabold text-sm text-zinc-900 dark:text-white uppercase tracking-wider">Jamii Menu</span>
                  </div>
                  <button 
                    onClick={() => setShowMenuDrawer(false)}
                    className="p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-400 hover:text-zinc-750 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <Icons.X className="w-5 h-5" />
                  </button>
                </div>

                {/* Profile Snapshot */}
                <div className="py-6 flex items-center gap-3">
                  <Avatar user={currentUser} size="md" />
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1">
                      {currentUser.displayName}
                    </h4>
                    <p className="text-xs text-zinc-400 font-mono">@{currentUser.username}</p>
                  </div>
                </div>

                {/* Navigation Items */}
                <div className="space-y-1.5 mt-2">
                  {[
                    { id: "feed", label: "Nyumbani (Home)", icon: <Icons.Home className="w-4 h-4" /> },
                    { id: "search", label: "Tafuta (Search)", icon: <Icons.Search className="w-4 h-4" /> },
                    { id: "messages", label: "Ujumbe (Messages)", icon: <Icons.Send className="w-4 h-4" /> },
                    { id: "activity", label: "Matukio (Activity)", icon: <Icons.Heart className="w-4 h-4" /> },
                    { id: "profile", label: "Profaili (Profile)", icon: <Icons.User className="w-4 h-4" /> },
                  ].map((item) => {
                    const isSelected = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id as TabType);
                          setSelectedThreadId(null);
                          setShowMenuDrawer(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all text-left cursor-pointer ${
                          isSelected
                            ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400"
                            : "hover:bg-zinc-50 text-zinc-650 hover:text-zinc-900 dark:hover:bg-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200"
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Settings & Extras */}
                <div className="border-t border-zinc-100 dark:border-zinc-900 mt-6 pt-6 space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-zinc-400 block font-mono px-3.5 mb-1">Mandhari & Taarifa</span>
                  
                  {/* Dark Mode Toggle */}
                  <button
                    onClick={() => {
                      const newTheme = theme === "dark" ? "light" : "dark";
                      setTheme(newTheme);
                      localStorage.setItem("jamiispace_theme", newTheme);
                      if (newTheme === "dark") {
                        document.documentElement.classList.add("dark");
                      } else {
                        document.documentElement.classList.remove("dark");
                      }
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold text-zinc-655 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-950 transition-all text-left cursor-pointer"
                  >
                    {theme === "dark" ? (
                      <>
                        <Icons.Sun className="w-4 h-4 text-amber-500" />
                        <span>Mwanga (Light Mode)</span>
                      </>
                    ) : (
                      <>
                        <Icons.Moon className="w-4 h-4 text-indigo-500" />
                        <span>Kiza (Dark Mode)</span>
                      </>
                    )}
                  </button>

                  {/* Dynamic Doc Slides links */}
                  {[
                    { id: "about", label: "Kuhusu Sisi (About)", icon: <Icons.Info className="w-4 h-4" /> },
                    { id: "privacy", label: "Faragha (Privacy)", icon: <Icons.ShieldCheck className="w-4 h-4" /> },
                    { id: "terms", label: "Vigezo (Terms)", icon: <Icons.FileText className="w-4 h-4" /> },
                    { id: "contact", label: "Mawasiliano (Contact)", icon: <Icons.Mail className="w-4 h-4" /> },
                  ].map((item) => {
                    const isSelected = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id as TabType);
                          setSelectedThreadId(null);
                          setShowMenuDrawer(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all text-left cursor-pointer ${
                          isSelected
                            ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400"
                            : "hover:bg-zinc-50 text-zinc-650 hover:text-zinc-900 dark:hover:bg-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200"
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}

                  <button
                    onClick={() => {
                      localStorage.removeItem("jamiispace_logged_in_status_v1");
                      localStorage.removeItem("jamiispace_me_v1");
                      setIsLoggedIn(false);
                      setShowMenuDrawer(false);
                      triggerToast("Logged out successfully! 🔐");
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/10 transition-all text-left cursor-pointer mt-2"
                  >
                    <Icons.LogOut className="w-4 h-4" />
                    <span>Ondoka (Log Out)</span>
                  </button>
                </div>
              </div>

              {/* Bottom Version Detail */}
              <div className="border-t border-zinc-100 dark:border-zinc-900 pt-4 mt-auto">
                <span className="text-[9px] uppercase font-bold text-zinc-400 block font-mono text-center">JAMII CLUB v1.8 • SHARDED</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
