import { useState } from "react";
import { Crown, Reply, Pin, Trash2, FileText, Download, SmilePlus, Ban, ShieldCheck } from "lucide-react";
import {
  type CommunityMessage,
  type CommunityReaction,
  QUICK_EMOJIS,
  formatChatTime,
  getInitials,
  getMediaKind,
} from "./types";

interface MessageBubbleProps {
  message: CommunityMessage;
  repliedMessage: CommunityMessage | null;
  reactions: CommunityReaction[];
  signedMediaUrl: string | null;
  currentUserId: string;
  isCurrentUserAdmin: boolean;
  isSenderBanned?: boolean;
  onReply: (msg: CommunityMessage) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onTogglePin: (msg: CommunityMessage) => void;
  onDelete: (msg: CommunityMessage) => void;
  onBanUser?: (msg: CommunityMessage) => void;
  onUnbanUser?: (msg: CommunityMessage) => void;
  onJumpToMessage: (messageId: string) => void;
  onOpenLightbox: (url: string, name: string | null) => void;
}

function renderTextWithLinks(text: string) {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, i) =>
    urlRegex.test(part) ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 text-primary-foreground/90 hover:opacity-80 break-all"
      >
        {part}
      </a>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export default function MessageBubble({
  message,
  repliedMessage,
  reactions,
  signedMediaUrl,
  currentUserId,
  isCurrentUserAdmin,
  isSenderBanned = false,
  onReply,
  onToggleReaction,
  onTogglePin,
  onDelete,
  onBanUser,
  onUnbanUser,
  onJumpToMessage,
  onOpenLightbox,
}: MessageBubbleProps) {
  const [showPicker, setShowPicker] = useState(false);
  const isOwn = message.user_id === currentUserId;
  const canDelete = isOwn || isCurrentUserAdmin;
  const canModerateSender = isCurrentUserAdmin && !isOwn && !message.is_admin;
  const mediaKind = getMediaKind(message.media_type);

  // Group reactions by emoji
  const groupedReactions = new Map<string, { count: number; reacted: boolean }>();
  for (const r of reactions) {
    const existing = groupedReactions.get(r.emoji);
    if (existing) {
      existing.count += 1;
      if (r.user_id === currentUserId) existing.reacted = true;
    } else {
      groupedReactions.set(r.emoji, { count: 1, reacted: r.user_id === currentUserId });
    }
  }

  return (
    <div
      id={`msg-${message.id}`}
      className={`group flex gap-2.5 px-2 sm:px-4 py-1.5 transition-colors rounded-xl ${
        isOwn ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar */}
      {!isOwn && (
        <div className="h-8 w-8 shrink-0 rounded-full border border-border bg-primary/15 flex items-center justify-center overflow-hidden mt-1">
          {message.sender_avatar ? (
            <img src={message.sender_avatar} alt={message.sender_name} className="h-full w-full object-cover" />
          ) : (
            <span className="text-[11px] font-semibold text-primary">{getInitials(message.sender_name)}</span>
          )}
        </div>
      )}

      <div className={`flex flex-col max-w-[82%] sm:max-w-[70%] ${isOwn ? "items-end" : "items-start"}`}>
        {/* Bubble */}
        <div
          className={`relative rounded-2xl px-3.5 py-2.5 border shadow-sm ${
            isOwn
              ? "bg-primary text-primary-foreground border-primary/40 rounded-tr-sm"
              : "bg-card text-foreground border-border rounded-tl-sm"
          }`}
        >
          {/* Sender Header */}
          {!isOwn && (
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs font-semibold text-primary truncate max-w-[180px]">
                {message.sender_name}
              </span>
              {message.is_admin && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                  <Crown size={10} />
                  Admin
                </span>
              )}
              {isCurrentUserAdmin && isSenderBanned && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-destructive/15 px-1.5 py-0.5 text-[10px] font-semibold text-destructive">
                  Banned
                </span>
              )}
            </div>
          )}

          {/* Replied-to Quote */}
          {repliedMessage && (
            <button
              type="button"
              onClick={() => onJumpToMessage(repliedMessage.id)}
              className={`mb-2 w-full text-left rounded-lg border-l-2 px-2.5 py-1.5 text-xs transition-opacity hover:opacity-90 ${
                isOwn
                  ? "border-primary-foreground/70 bg-primary-foreground/15 text-primary-foreground"
                  : "border-primary bg-muted/60 text-muted-foreground"
              }`}
            >
              <p className="font-semibold truncate">{repliedMessage.sender_name}</p>
              <p className="truncate opacity-85">
                {repliedMessage.content || repliedMessage.media_name || "Attachment"}
              </p>
            </button>
          )}

          {/* Media */}
          {message.media_url && (
            <div className="mb-2">
              {!signedMediaUrl ? (
                <div className="h-36 w-52 rounded-xl bg-muted/40 animate-pulse flex items-center justify-center text-xs text-muted-foreground">
                  Loading media…
                </div>
              ) : mediaKind === "image" ? (
                <button
                  type="button"
                  onClick={() => onOpenLightbox(signedMediaUrl, message.media_name)}
                  className="block overflow-hidden rounded-xl border border-border/40 focus:outline-none"
                >
                  <img
                    src={signedMediaUrl}
                    alt={message.media_name || "Shared photo"}
                    loading="lazy"
                    className="max-h-72 max-w-full rounded-xl object-cover hover:opacity-95 transition-opacity"
                  />
                </button>
              ) : mediaKind === "video" ? (
                <video
                  src={signedMediaUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="max-h-72 max-w-full rounded-xl border border-border/40"
                />
              ) : (
                <a
                  href={signedMediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={message.media_name || "file"}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                    isOwn
                      ? "border-primary-foreground/25 bg-primary-foreground/10 hover:bg-primary-foreground/20"
                      : "border-border bg-muted/40 hover:bg-muted/70"
                  }`}
                >
                  <FileText size={18} className="shrink-0" />
                  <span className="truncate font-medium max-w-[180px] sm:max-w-[240px]">
                    {message.media_name || "Download file"}
                  </span>
                  <Download size={14} className="shrink-0 ml-auto opacity-80" />
                </a>
              )}
            </div>
          )}

          {/* Text Content */}
          {message.content && (
            <p className="text-[14px] leading-relaxed whitespace-pre-wrap break-words">
              {renderTextWithLinks(message.content)}
            </p>
          )}

          {/* Footer: Pinned + Time */}
          <div
            className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${
              isOwn ? "text-primary-foreground/75" : "text-muted-foreground"
            }`}
          >
            {message.is_pinned && <Pin size={10} className="inline" />}
            <span>{formatChatTime(message.created_at)}</span>
          </div>
        </div>

        {/* Reactions */}
        {groupedReactions.size > 0 && (
          <div className={`mt-1 flex flex-wrap gap-1 ${isOwn ? "justify-end" : "justify-start"}`}>
            {Array.from(groupedReactions.entries()).map(([emoji, info]) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onToggleReaction(message.id, emoji)}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors ${
                  info.reacted
                    ? "border-primary bg-primary/20 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/50"
                }`}
              >
                <span>{emoji}</span>
                <span className="text-[11px] font-medium">{info.count}</span>
              </button>
            ))}
          </div>
        )}

        {/* Hover / Tap Action Bar */}
        <div
          className={`mt-1 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity ${
            isOwn ? "flex-row-reverse" : "flex-row"
          }`}
        >
          <button
            type="button"
            onClick={() => onReply(message)}
            title="Reply"
            className="rounded-lg p-1 text-muted-foreground hover:bg-card hover:text-foreground transition-colors"
          >
            <Reply size={14} />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPicker((v) => !v)}
              title="React"
              className="rounded-lg p-1 text-muted-foreground hover:bg-card hover:text-foreground transition-colors"
            >
              <SmilePlus size={14} />
            </button>
            {showPicker && (
              <div
                className={`absolute bottom-7 z-30 flex items-center gap-1 rounded-full border border-border bg-popover px-2 py-1 shadow-lg ${
                  isOwn ? "right-0" : "left-0"
                }`}
              >
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      onToggleReaction(message.id, emoji);
                      setShowPicker(false);
                    }}
                    className="rounded-full p-1 text-sm hover:scale-125 transition-transform"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
          {isCurrentUserAdmin && (
            <button
              type="button"
              onClick={() => onTogglePin(message)}
              title={message.is_pinned ? "Unpin message" : "Pin message"}
              className={`rounded-lg p-1 transition-colors ${
                message.is_pinned
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:bg-card hover:text-foreground"
              }`}
            >
              <Pin size={14} />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete(message)}
              title="Delete message"
              className="rounded-lg p-1 text-muted-foreground hover:bg-card hover:text-destructive transition-colors"
            >
              <Trash2 size={14} />
            </button>
          )}
          {canModerateSender && (
            isSenderBanned ? (
              <button
                type="button"
                onClick={() => onUnbanUser?.(message)}
                title={`Unban ${message.sender_name}`}
                className="rounded-lg p-1 text-muted-foreground hover:bg-card hover:text-primary transition-colors"
              >
                <ShieldCheck size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onBanUser?.(message)}
                title={`Ban ${message.sender_name}`}
                className="rounded-lg p-1 text-muted-foreground hover:bg-card hover:text-destructive transition-colors"
              >
                <Ban size={14} />
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}