import React, { useState, useEffect } from "react";
import { ClubThread, ClubUser, ClubReply } from "../types";
import { motion, AnimatePresence } from "motion/react";
import * as Icons from "lucide-react";
import Avatar from "./Avatar";
import VerificationBadge from "./VerificationBadge";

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

interface ThreadCardProps {
  key?: any;
  thread: ClubThread;
  currentUser: ClubUser;
  onLike: (id: string) => void;
  onRepost: (id: string) => void;
  onAddReply: (threadId: string, replyContent: string) => void;
  onViewThread?: (id: string) => void;
  onViewReply?: (threadId: string, replyId: string) => void;
  isDetailedView?: boolean;
  onReplyToggle?: (isOpen: boolean) => void;
}

export default function ThreadCard({
  thread,
  currentUser,
  onLike,
  onRepost,
  onAddReply,
  onViewThread,
  onViewReply,
  isDetailedView = false,
  onReplyToggle
}: ThreadCardProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyInput, setReplyInput] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);
  const [localVoteIndex, setLocalVoteIndex] = useState<number | null>(null);
  const [localReplies, setLocalReplies] = useState(thread.replies);

  const [likedReplies, setLikedReplies] = useState<Record<string, boolean>>({});
  const [repostedReplies, setRepostedReplies] = useState<Record<string, boolean>>({});
  const [replyLikeCounts, setReplyLikeCounts] = useState<Record<string, number>>({});
  const [replyRepostCounts, setReplyRepostCounts] = useState<Record<string, number>>({});

  const [liveViews, setLiveViews] = useState(() => thread.views || Math.floor(Math.random() * 80) + 40);
  const [replyViews, setReplyViews] = useState<Record<string, number>>({});

  useEffect(() => {
    const handleViews = setInterval(() => {
      setLiveViews(v => v + (Math.random() > 0.45 ? 1 : 0));
    }, 8000 + Math.random() * 4000);
    return () => clearInterval(handleViews);
  }, []);

  useEffect(() => {
    const handleReplyViews = setInterval(() => {
      setReplyViews(prev => {
        const updated = { ...prev };
        thread.replies.forEach(r => {
          const prevVal = updated[r.id] !== undefined ? updated[r.id] : (r.views || Math.floor(Math.random() * 20) + 10);
          updated[r.id] = prevVal + (Math.random() > 0.65 ? 1 : 0);
        });
        return updated;
      });
    }, 12000);
    return () => clearInterval(handleReplyViews);
  }, [thread.replies]);

  const handleShare = () => {
    navigator.clipboard.writeText(`https://jamiispace.com/thread/${thread.id}`);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const submitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim()) return;
    onAddReply(thread.id, replyInput.trim());
    setReplyInput("");
    setShowReplyForm(false);
    if (onReplyToggle) {
      onReplyToggle(false);
    }
  };

  return (
    <div className="w-full bg-white dark:bg-[#000000] border-b border-zinc-100 dark:border-zinc-900 py-5 transition-colors">
      <div className="flex gap-4 relative">
        
        {/* Left side: Avatar & Connector line if replies exist */}
        <div className="flex flex-col items-center shrink-0">
          <div onClick={() => onViewThread && onViewThread(thread.id)} className="cursor-pointer">
            <Avatar user={thread.author} size="md" />
          </div>
          {thread.replies.length > 0 && (
            <div className="w-[1.5px] bg-zinc-200 dark:bg-zinc-800 flex-1 my-2"></div>
          )}
          {thread.replies.length > 0 && (
            <div className="flex -space-x-1.5 mt-1">
              {thread.replies.slice(0, 2).map((rep, idx) => (
                <Avatar key={rep.id || idx} user={rep.author} size="xs" />
              ))}
            </div>
          )}
        </div>

        {/* Right side: content body */}
        <div className="flex-1 space-y-0.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-sm text-zinc-900 dark:text-zinc-100 hover:underline cursor-pointer">
                {thread.author.displayName}
              </span>
              <span className="text-xs text-zinc-400 dark:text-zinc-500 hover:underline">
                {thread.author.username}
              </span>
              {thread.author.isVerified && (
                <VerificationBadge className="w-4 h-4 text-blue-500 fill-blue-500" />
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 dark:text-zinc-600 font-mono">
                {thread.timestamp}
              </span>
              <button className="text-zinc-350 hover:text-zinc-600 dark:text-zinc-700 dark:hover:text-zinc-400 cursor-pointer">
                <Icons.MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-[14px] leading-relaxed text-zinc-800 dark:text-zinc-200 break-words whitespace-pre-wrap">
            {renderStyledText(thread.content)}
          </p>

          {thread.image ? (
            <div className="mt-2.5 overflow-hidden rounded-xl border border-zinc-200/60 dark:border-zinc-800/80 transition-all max-h-[350px]">
              <img 
                src={thread.image} 
                alt="Post attachment" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover" 
              />
            </div>
          ) : null}

          {thread.video ? (
            <div className="mt-2.5 overflow-hidden rounded-xl border border-zinc-200/60 dark:border-zinc-800/80 transition-all bg-zinc-950 max-h-[350px] relative">
              <video 
                src={thread.video} 
                controls 
                loop 
                muted
                playsInline
                className="w-full h-full max-h-[350px] object-cover" 
              />
            </div>
          ) : null}

          {thread.gif ? (
            <div className="mt-2.5 overflow-hidden rounded-xl border border-zinc-200/60 dark:border-zinc-800/80 bg-zinc-55/40 dark:bg-zinc-950/40 max-w-[280px]">
              <img 
                src={thread.gif} 
                alt="GIF Attachment" 
                className="w-full h-auto object-cover max-h-[220px]" 
              />
            </div>
          ) : null}

          {thread.sticker ? (
            <div className="mt-2.5 flex justify-start">
              <motion.img 
                src={thread.sticker} 
                alt="Sticker" 
                whileHover={{ scale: 1.1, rotate: 2 }}
                className="w-28 h-28 object-contain cursor-default select-none transition-transform" 
              />
            </div>
          ) : null}

          {/* Custom Poll Rendering */}
          {thread.poll && (
            <div className="mt-3 p-4 rounded-xl border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-950/20 space-y-2.5">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-105 font-sans">
                {thread.poll.question}
              </p>
              <div className="space-y-2">
                {thread.poll.options.map((opt, idx) => {
                  const hasVoted = localVoteIndex !== null;
                  const isUserVote = localVoteIndex === idx;
                  const displayVotes = opt.votes + (localVoteIndex === idx ? 1 : 0);
                  const totalVotes = thread.poll!.options.reduce((sum, o) => sum + o.votes, 0) + (localVoteIndex !== null ? 1 : 0);
                  const pct = totalVotes > 0 ? Math.round((displayVotes / totalVotes) * 100) : 0;

                  return (
                    <button
                      key={idx}
                      disabled={hasVoted}
                      onClick={() => setLocalVoteIndex(idx)}
                      className="w-full relative overflow-hidden h-10 rounded-lg border border-zinc-150 dark:border-zinc-850 flex items-center justify-between px-3 text-sm transition-all focus:outline-none hover:bg-zinc-100/50 dark:hover:bg-zinc-900/30 text-zinc-850 dark:text-zinc-250 cursor-pointer disabled:cursor-default text-left"
                    >
                      {/* Progress Fill bar */}
                      {hasVoted && (
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                          className={`absolute inset-y-0 left-0 ${
                            isUserVote ? "bg-indigo-500/15 dark:bg-indigo-500/20" : "bg-zinc-150/50 dark:bg-zinc-800/50"
                          }`}
                        />
                      )}
                      
                      <span className="relative z-10 font-medium font-sans">
                        {opt.text}
                      </span>
                      {hasVoted && (
                        <span className="relative z-10 text-xs font-mono font-bold text-zinc-500">
                          {pct}% ({displayVotes})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Interaction Icons matching Threads */}
          <div className="flex items-center gap-4 pt-2.5">
            <button
              onClick={() => onLike(thread.id)}
              className={`flex items-center gap-1.5 group cursor-pointer transition-colors ${
                thread.isLikedByUser
                  ? "text-red-500 font-semibold"
                  : "text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-500"
              }`}
            >
              <Icons.Heart
                className={`w-[18px] h-[18px] transition-transform group-active:scale-125 ${
                  thread.isLikedByUser ? "fill-red-500 text-red-500" : ""
                }`}
              />
              <SmoothCount count={thread.likes} />
            </button>

            <button
              onClick={() => {
                if (onViewThread) {
                  onViewThread(thread.id);
                } else {
                  const nextState = !showReplyForm;
                  setShowReplyForm(nextState);
                  if (onReplyToggle) {
                    onReplyToggle(nextState);
                  }
                }
              }}
              className="flex items-center gap-1.5 text-zinc-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-400 group cursor-pointer"
            >
              <Icons.MessageCircle className="w-[18px] h-[18px] transition-transform group-active:scale-125" />
              <SmoothCount count={thread.replies.length} />
            </button>

            <button
              onClick={() => onRepost(thread.id)}
              className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                thread.isRepostedByUser
                  ? "text-emerald-500 font-semibold"
                  : "text-zinc-400 dark:text-zinc-500 hover:text-emerald-500 dark:hover:text-emerald-500"
              }`}
            >
              <CircularRepostIcon className="w-[18px] h-[18px]" />
              <SmoothCount count={thread.reposts} />
            </button>

            <button
              onClick={handleShare}
              className="text-zinc-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-400 cursor-pointer relative"
              title="Copy share link"
            >
              <Icons.Send className="w-[18px] h-[18px]" />
              <AnimatePresence>
                {copySuccess && (
                  <motion.span
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: -18 }}
                    exit={{ opacity: 0 }}
                    className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-zinc-950 text-white text-[9px] px-1.5 py-0.5 rounded font-mono uppercase font-bold tracking-wider whitespace-nowrap z-30 shadow border border-zinc-800"
                  >
                    LINK COPIED
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Highlights analytics button (Far-right) */}
            <button
              className="flex items-center gap-1 text-zinc-400 dark:text-zinc-500 hover:text-sky-500 dark:hover:text-sky-400 cursor-pointer ml-auto transition-colors border-0 p-0 focus:outline-none"
              title="Views"
            >
              <Icons.BarChart2 className="w-[18px] h-[18px]" />
              <SmoothCount count={liveViews} />
            </button>
          </div>

          {/* Inline comments section */}
          {thread.replies.length > 0 && (
            <div className="pt-3 space-y-3 pl-2">
              {thread.replies.map((reply) => (
                <div key={reply.id} className="flex gap-3 items-start pt-2 border-t border-zinc-50 dark:border-[#0f0f0f]">
                  <Avatar user={reply.author} size="sm" />
                  <div className="flex-1 min-w-0 space-y-0.5">
                    {/* Comment Header: User info left, timestamp and more button right */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-display font-bold text-xs text-zinc-900 dark:text-zinc-200 truncate">
                          {reply.author.displayName}
                        </span>
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono truncate">
                          {reply.author.username}
                        </span>
                        {reply.author.isVerified && (
                          <VerificationBadge className="w-3 h-3 text-blue-500 fill-blue-500 shrink-0" />
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-650 font-mono">
                          {reply.timestamp || "1m"}
                        </span>
                        <button className="text-zinc-350 hover:text-zinc-500 dark:text-zinc-700 dark:hover:text-zinc-400 cursor-pointer">
                          <Icons.MoreHorizontal className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-[13px] leading-relaxed text-zinc-750 dark:text-zinc-350 break-words font-sans">
                      {renderStyledText(reply.content)}
                    </p>

                    {(reply as any).image ? (
                      <div className="mt-2 overflow-hidden rounded-xl border border-zinc-200/50 dark:border-zinc-800/80 transition-all max-h-[250px]">
                        <img 
                          src={(reply as any).image} 
                          alt="Comment attachment" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover" 
                        />
                      </div>
                    ) : null}

                    {/* Action buttons (Like, Comment, Repost, Share, Views) matching Post Card exactly */}
                    <div className="flex items-center gap-4 pt-1.5 mt-1">
                      <button
                        onClick={() => {
                          const isLiked = !likedReplies[reply.id];
                          setLikedReplies(prev => ({ ...prev, [reply.id]: isLiked }));
                          setReplyLikeCounts(prev => ({
                            ...prev,
                            [reply.id]: (replyLikeCounts[reply.id] !== undefined ? replyLikeCounts[reply.id] : reply.likes) + (isLiked ? 1 : -1)
                          }));
                        }}
                        className={`flex items-center gap-1.5 group cursor-pointer transition-colors ${
                          likedReplies[reply.id]
                            ? "text-red-500 font-semibold"
                            : "text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-500"
                        }`}
                      >
                        <Icons.Heart
                          className={`w-[18px] h-[18px] transition-transform group-active:scale-125 ${
                            likedReplies[reply.id] ? "fill-red-500 text-red-500" : ""
                          }`}
                        />
                        <SmoothCount count={replyLikeCounts[reply.id] !== undefined ? replyLikeCounts[reply.id] : reply.likes} />
                      </button>

                      <button
                        onClick={() => {
                          if (onViewReply) {
                            onViewReply(thread.id, reply.id);
                          } else {
                            setShowReplyForm(true);
                            if (onReplyToggle) {
                              onReplyToggle(true);
                            }
                          }
                        }}
                        className="flex items-center gap-1.5 text-zinc-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-400 group cursor-pointer"
                      >
                        <Icons.MessageCircle className="w-[18px] h-[18px] transition-transform group-active:scale-125" />
                        <SmoothCount count={(reply.replies || []).length} />
                      </button>

                      <button
                        onClick={() => {
                          const isReposted = !repostedReplies[reply.id];
                          setRepostedReplies(prev => ({ ...prev, [reply.id]: isReposted }));
                          setReplyRepostCounts(prev => ({
                            ...prev,
                            [reply.id]: (replyRepostCounts[reply.id] !== undefined ? replyRepostCounts[reply.id] : (reply.reposts || 0)) + (isReposted ? 1 : -1)
                          }));
                        }}
                        className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                          repostedReplies[reply.id]
                            ? "text-emerald-500 font-semibold"
                            : "text-zinc-400 dark:text-zinc-500 hover:text-emerald-500 dark:hover:text-emerald-500"
                        }`}
                      >
                        <CircularRepostIcon className="w-[18px] h-[18px]" />
                        <SmoothCount count={replyRepostCounts[reply.id] !== undefined ? replyRepostCounts[reply.id] : (reply.reposts || 0)} />
                      </button>

                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`https://jamiispace.com/thread/${thread.id}/reply/${reply.id}`);
                        }}
                        className="text-zinc-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-400 cursor-pointer transition-colors"
                        title="Copy reply share link"
                      >
                        <Icons.Send className="w-[18px] h-[18px]" />
                      </button>

                      {/* Highlights analytics button (Far-right) */}
                      <button
                        className="flex items-center gap-1 text-zinc-400 dark:text-zinc-500 hover:text-sky-500 dark:hover:text-sky-400 cursor-pointer ml-auto transition-colors border-0 p-0 focus:outline-none"
                        title="Views"
                      >
                        <Icons.BarChart2 className="w-[18px] h-[18px]" />
                        <SmoothCount count={replyViews[reply.id] !== undefined ? replyViews[reply.id] : (reply.views || 0)} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Reply form overlay / slider */}
          <AnimatePresence>
            {showReplyForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden pt-4"
              >
                <form onSubmit={submitReply} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={replyInput}
                    onChange={(e) => setReplyInput(e.target.value)}
                    placeholder={`Reply to ${thread.author.username}...`}
                    className="flex-1 text-xs px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-500 text-zinc-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={!replyInput.trim()}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-200 dark:disabled:bg-zinc-900 text-white disabled:text-zinc-400 dark:disabled:text-zinc-650 rounded-xl text-xs font-display font-bold uppercase tracking-wider cursor-pointer transition-all"
                  >
                    Reply
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </div>
  );
}
