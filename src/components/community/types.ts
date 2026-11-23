export interface CommunityMessage {
  id: string;
  user_id: string;
  sender_name: string;
  sender_avatar: string | null;
  is_admin: boolean;
  content: string | null;
  media_url: string | null;
  media_type: string | null;
  media_name: string | null;
  reply_to_id: string | null;
  is_pinned: boolean;
  created_at: string;
}

export interface CommunityReaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
}

export const QUICK_EMOJIS = ["🔥", "❤️", "👍", "😂", "🚀", "👏"] as const;

export const COMPOSER_EMOJIS = [
  "🔥", "❤️", "👍", "😂", "🚀", "👏", "🙌", "💯",
  "🎉", "😍", "🤯", "💪", "✨", "🙏", "😎", "👀",
] as const;

export function formatChatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function formatDateDivider(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((today - target) / 86_400_000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

export function getMediaKind(mimeOrType: string | null): "image" | "video" | "file" {
  if (!mimeOrType) return "file";
  if (mimeOrType.startsWith("image/")) return "image";
  if (mimeOrType.startsWith("video/")) return "video";
  return "file";
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "M";
  const second = parts[1]?.[0] ?? "";
  return (first + second).toUpperCase();
}