export type TabType =
  | "feed"
  | "search"
  | "create"
  | "activity"
  | "profile"
  | "messages"
  | "thread-detail"
  | "comment-detail"
  | "settings"
  | "legal";

export interface ClubUser {
  username: string;
  displayName: string;
  avatarColor: string;
  isVerified?: boolean;
  isFollowing?: boolean;
  bio?: string;
  views?: number;
}

export interface ClubReply {
  id: string;
  author: ClubUser;
  content: string;
  timestamp: string;
  likes: number;
  reposts?: number;
  isLikedByUser?: boolean;
  isRepostedByUser?: boolean;
  views?: number; // Highlight views / analytic tracker
  replies?: ClubReply[];
}

export interface ClubThread {
  id: string;
  author: ClubUser;
  content: string;
  timestamp: string;
  likes: number;
  reposts?: number;
  image?: string;
  video?: string;
  poll?: {
    question: string;
    options: { text: string; votes: number }[];
    votedOptionIndex?: number;
  };
  gif?: string;
  sticker?: string;
  replies: ClubReply[];
  isLikedByUser?: boolean;
  isRepostedByUser?: boolean;
  views?: number; // Highlight views / analytic tracker
  createdAt?: number;
}
