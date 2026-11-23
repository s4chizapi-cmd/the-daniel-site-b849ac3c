import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { communityMemberCountOptions } from "@/lib/community-stats";
import {
  Send,
  Paperclip,
  Smile,
  Search,
  X,
  Pin,
  Users,
  MessageSquare,
  Loader2,
  ArrowDown,
  FileText,
  Lock,
  Ban,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { getCommunityMediaSignedUrls } from "@/lib/community-media.functions";
import logoAsset from "@/assets/influenix-logo.jpg.asset.json";
import MessageBubble from "@/components/community/MessageBubble";
import {
  type CommunityMessage,
  type CommunityReaction,
  COMPOSER_EMOJIS,
  formatDateDivider,
  getMediaKind,
} from "@/components/community/types";

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export default function CommunityChat() {
  const { data: memberCount } = useQuery(communityMemberCountOptions);
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<{
    id: string;
    email?: string;
    displayName: string;
    avatarUrl: string | null;
  } | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCurrentUserBanned, setIsCurrentUserBanned] = useState(false);
  const [bannedUserIds, setBannedUserIds] = useState<Set<string>>(new Set());
  const [banTarget, setBanTarget] = useState<CommunityMessage | null>(null);
  const [banning, setBanning] = useState(false);

  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [reactions, setReactions] = useState<CommunityReaction[]>([]);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [onlineCount, setOnlineCount] = useState(1);

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyTo, setReplyTo] = useState<CommunityMessage | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreview, setPendingPreview] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [lightbox, setLightbox] = useState<{ url: string; name: string | null } | null>(null);

  const feedRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const signedUrlsRef = useRef<Record<string, string>>({});
  signedUrlsRef.current = signedUrls;

  // Auth listener
  useEffect(() => {
    let active = true;
    const applySession = async (sessionUser: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null) => {
      if (!active) return;
      if (!sessionUser) {
        setUser(null);
        setIsAdmin(false);
        setAuthLoading(false);
        return;
      }
      const meta = sessionUser.user_metadata ?? {};
      const displayName =
        (typeof meta["display_name"] === "string" && meta["display_name"].trim()) ||
        (typeof meta["full_name"] === "string" && meta["full_name"].trim()) ||
        sessionUser.email?.split("@")[0] ||
        "Member";
      const avatarUrl = typeof meta["avatar_url"] === "string" ? meta["avatar_url"] : null;
      setUser({ id: sessionUser.id, email: sessionUser.email, displayName, avatarUrl });
      const [roleRes, banRes] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", sessionUser.id),
        supabase.from("banned_users").select("user_id").eq("user_id", sessionUser.id).maybeSingle(),
      ]);
      if (active) {
        const adminFlag = Boolean(roleRes.data?.some((r) => r.role === "admin"));
        setIsAdmin(adminFlag);
        setIsCurrentUserBanned(Boolean(banRes.data));
        setAuthLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      void applySession(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Sign storage paths in batch
  const resolveSignedUrls = useCallback(async (paths: string[]) => {
    const missing = Array.from(new Set(paths.filter((p) => p && !signedUrlsRef.current[p])));
    if (missing.length === 0) return;
    try {
      const res = await getCommunityMediaSignedUrls({ data: { paths: missing } });
      if (!res?.urls) return;
      setSignedUrls((prev) => ({ ...prev, ...res.urls }));
    } catch {
      // ignore transient signing errors
    }
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = feedRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  // Load messages, reactions & subscribe to Realtime
  useEffect(() => {
    if (!user) return;
    let active = true;

    const loadInitial = async () => {
      setLoadingMessages(true);
      const [msgRes, reactRes] = await Promise.all([
        supabase
          .from("community_messages")
          .select("*")
          .order("created_at", { ascending: true })
          .limit(200),
        supabase.from("community_reactions").select("*"),
      ]);

      if (!active) return;
      if (msgRes.error) {
        toast.error("Failed to load messages. Please try again.");
      } else {
        const rows = (msgRes.data ?? []) as CommunityMessage[];
        setMessages(rows);
        const mediaPaths = rows.map((m) => m.media_url).filter((u): u is string => Boolean(u));
        void resolveSignedUrls(mediaPaths);
      }
      if (!reactRes.error && reactRes.data) {
        setReactions(reactRes.data as CommunityReaction[]);
      }
      if (isAdmin) {
        const { data: bans } = await supabase.from("banned_users").select("user_id");
        if (active && bans) {
          setBannedUserIds(new Set(bans.map((b) => b.user_id)));
        }
      }
      setLoadingMessages(false);
      requestAnimationFrame(() => scrollToBottom(false));
    };

    void loadInitial();

    // Unique channel name for postgres_changes
    const dbChannel = supabase
      .channel(`community-db-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "community_messages" },
        (payload) => {
          const newMsg = payload.new as CommunityMessage;
          setMessages((prev) => (prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]));
          if (newMsg.media_url) void resolveSignedUrls([newMsg.media_url]);
          const el = feedRef.current;
          const nearBottom = !el || el.scrollHeight - el.scrollTop - el.clientHeight < 180;
          if (nearBottom || newMsg.user_id === user.id) {
            requestAnimationFrame(() => scrollToBottom(true));
          } else {
            setShowScrollDown(true);
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "community_messages" },
        (payload) => {
          const updated = payload.new as CommunityMessage;
          setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        },
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "community_messages" },
        (payload) => {
          const deletedId = (payload.old as { id?: string }).id;
          if (deletedId) {
            setMessages((prev) => prev.filter((m) => m.id !== deletedId));
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "community_reactions" },
        (payload) => {
          const added = payload.new as CommunityReaction;
          setReactions((prev) => (prev.some((r) => r.id === added.id) ? prev : [...prev, added]));
        },
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "community_reactions" },
        (payload) => {
          const oldId = (payload.old as { id?: string }).id;
          if (oldId) {
            setReactions((prev) => prev.filter((r) => r.id !== oldId));
          }
        },
      )
      .subscribe();

    // Shared room for online presence
    const presenceChannel = supabase.channel("influenix-community-presence", {
      config: { presence: { key: user.id } },
    });
    presenceChannel
      .on("presence", { event: "sync" }, () => {
        const state = presenceChannel.presenceState();
        setOnlineCount(Math.max(1, Object.keys(state).length));
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await presenceChannel.track({ user_id: user.id, name: user.displayName });
        }
      });

    return () => {
      active = false;
      void supabase.removeChannel(dbChannel);
      void supabase.removeChannel(presenceChannel);
    };
  }, [user, isAdmin, resolveSignedUrls, scrollToBottom]);

  // File picker handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      toast.error("File is larger than 25MB. Please choose a smaller file.");
      return;
    }
    setPendingFile(file);
    if (file.type.startsWith("image/")) {
      setPendingPreview(URL.createObjectURL(file));
    } else {
      setPendingPreview(null);
    }
  };

  const clearPendingFile = () => {
    if (pendingPreview) URL.revokeObjectURL(pendingPreview);
    setPendingFile(null);
    setPendingPreview(null);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!user || sending) return;
    const trimmed = text.trim();
    if (!trimmed && !pendingFile) return;

    setSending(true);
    try {
      let mediaPath: string | null = null;
      let mediaType: string | null = null;
      let mediaName: string | null = null;

      if (pendingFile) {
        const safeName = pendingFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${user.id}/${Date.now()}-${safeName}`;
        const { error: uploadErr } = await supabase.storage
          .from("community-media")
          .upload(path, pendingFile, { contentType: pendingFile.type || "application/octet-stream" });
        if (uploadErr) {
          toast.error("Failed to upload file. Please try again.");
          setSending(false);
          return;
        }
        mediaPath = path;
        mediaType = pendingFile.type || "application/octet-stream";
        mediaName = pendingFile.name;
      }

      const { error: insertErr } = await supabase.from("community_messages").insert({
        user_id: user.id,
        sender_name: user.displayName,
        sender_avatar: user.avatarUrl,
        is_admin: isAdmin,
        content: trimmed || null,
        media_url: mediaPath,
        media_type: mediaType,
        media_name: mediaName,
        reply_to_id: replyTo?.id ?? null,
      });

      if (insertErr) {
        toast.error(
          isCurrentUserBanned
            ? "You are banned from sending messages."
            : "Failed to send message. Please try again.",
        );
      } else {
        setText("");
        setReplyTo(null);
        setShowEmojiPicker(false);
        clearPendingFile();
        textareaRef.current?.focus();
      }
    } finally {
      setSending(false);
    }
  };

  const handleToggleReaction = async (messageId: string, emoji: string) => {
    if (!user) return;
    const existing = reactions.find(
      (r) => r.message_id === messageId && r.user_id === user.id && r.emoji === emoji,
    );
    if (existing) {
      await supabase.from("community_reactions").delete().eq("id", existing.id);
    } else {
      await supabase.from("community_reactions").insert({
        message_id: messageId,
        user_id: user.id,
        emoji,
      });
    }
  };

  const handleTogglePin = async (msg: CommunityMessage) => {
    if (!isAdmin) return;
    const { error } = await supabase
      .from("community_messages")
      .update({ is_pinned: !msg.is_pinned })
      .eq("id", msg.id);
    if (error) toast.error("Failed to update pin.");
    else toast.success(msg.is_pinned ? "Message unpinned" : "Message pinned");
  };

  const handleDelete = async (msg: CommunityMessage) => {
    const { error } = await supabase.from("community_messages").delete().eq("id", msg.id);
    if (error) {
      toast.error("Failed to delete message.");
    } else {
      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
      toast.success("Message deleted");
      if (msg.media_url) {
        void supabase.storage.from("community-media").remove([msg.media_url]);
      }
    }
  };

  const handleConfirmBan = async (deleteAllMessages: boolean) => {
    if (!isAdmin || !user || !banTarget || banning) return;
    setBanning(true);
    try {
      const { error: banErr } = await supabase.from("banned_users").upsert(
        {
          user_id: banTarget.user_id,
          reason: "Banned from community chat by admin",
          banned_by: user.id,
        },
        { onConflict: "user_id" },
      );
      if (banErr) {
        toast.error("Failed to ban user.");
        return;
      }
      setBannedUserIds((prev) => new Set(prev).add(banTarget.user_id));

      if (deleteAllMessages) {
        const userMsgs = messages.filter((m) => m.user_id === banTarget.user_id);
        const mediaPaths = userMsgs.map((m) => m.media_url).filter((u): u is string => Boolean(u));
        const { error: delErr } = await supabase
          .from("community_messages")
          .delete()
          .eq("user_id", banTarget.user_id);
        if (!delErr) {
          setMessages((prev) => prev.filter((m) => m.user_id !== banTarget.user_id));
          if (mediaPaths.length > 0) {
            void supabase.storage.from("community-media").remove(mediaPaths);
          }
        }
      }
      toast.success(
        deleteAllMessages
          ? `${banTarget.sender_name} has been banned and their messages were deleted.`
          : `${banTarget.sender_name} has been banned from the chat.`,
      );
      setBanTarget(null);
    } finally {
      setBanning(false);
    }
  };

  const handleUnban = async (msg: CommunityMessage) => {
    if (!isAdmin) return;
    const { error } = await supabase.from("banned_users").delete().eq("user_id", msg.user_id);
    if (error) {
      toast.error("Failed to unban user.");
    } else {
      setBannedUserIds((prev) => {
        const next = new Set(prev);
        next.delete(msg.user_id);
        return next;
      });
      toast.success(`${msg.sender_name} has been unbanned.`);
    }
  };

  const handleJumpToMessage = (messageId: string) => {
    const el = document.getElementById(`msg-${messageId}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("bg-primary/15");
    setTimeout(() => el.classList.remove("bg-primary/15"), 1500);
  };

  const messagesById = useMemo(() => {
    const map = new Map<string, CommunityMessage>();
    for (const m of messages) map.set(m.id, m);
    return map;
  }, [messages]);

  const reactionsByMsg = useMemo(() => {
    const map = new Map<string, CommunityReaction[]>();
    for (const r of reactions) {
      const list = map.get(r.message_id) ?? [];
      list.push(r);
      map.set(r.message_id, list);
    }
    return map;
  }, [reactions]);

  const pinnedMessage = useMemo(
    () => [...messages].reverse().find((m) => m.is_pinned) ?? null,
    [messages],
  );

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.content?.toLowerCase().includes(q) ||
        m.sender_name.toLowerCase().includes(q) ||
        m.media_name?.toLowerCase().includes(q),
    );
  }, [messages, searchQuery]);

  return (
    <div className="min-h-[100dvh] h-[100dvh] bg-background text-foreground flex flex-col overflow-hidden">
      <Navbar />

      <main className="flex-1 flex flex-col pt-[68px] overflow-hidden max-w-5xl w-full mx-auto">
        {authLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : !user ? (
          <div className="flex-1 flex items-center justify-center px-4">
            <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
              <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                <Lock className="h-6 w-6 text-primary" />
              </div>
              <h1 className="font-sans text-2xl font-bold text-foreground mb-2">
                INFLUENIX Community
              </h1>
              <p className="text-sm text-muted-foreground mb-6">
                Sign in to join the group chat, share photos &amp; files, and connect with other members.
              </p>
              <Link
                to="/auth"
                search={{ redirect: "/community" }}
                className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Login / Sign Up
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 sm:my-3 sm:rounded-2xl sm:border sm:border-border bg-background sm:bg-card/40 overflow-hidden">
            {/* Telegram-style Group Header */}
            <header className="shrink-0 flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={logoAsset.url}
                  alt="INFLUENIX Community"
                  className="h-10 w-10 rounded-full border border-primary/40 object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h1 className="font-sans text-base font-bold text-foreground truncate">
                    INFLUENIX Community
                  </h1>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 text-primary font-medium">
                      <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                      {onlineCount} online
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Users size={12} />
                      {memberCount == null ? "—" : memberCount.toLocaleString()} members
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchOpen((v) => !v);
                  if (searchOpen) setSearchQuery("");
                }}
                aria-label="Search messages"
                className="rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                {searchOpen ? <X size={18} /> : <Search size={18} />}
              </button>
            </header>

            {/* Search Bar */}
            {searchOpen && (
              <div className="shrink-0 border-b border-border bg-card/80 px-4 py-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search messages or member name..."
                  autoFocus
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
            )}

            {/* Pinned Message Banner */}
            {pinnedMessage && (
              <div className="shrink-0 flex items-center justify-between gap-3 border-b border-border bg-primary/10 px-4 py-2">
                <button
                  type="button"
                  onClick={() => handleJumpToMessage(pinnedMessage.id)}
                  className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                >
                  <Pin size={14} className="text-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-primary">Pinned Message</p>
                    <p className="text-xs text-foreground/90 truncate">
                      {pinnedMessage.content || pinnedMessage.media_name || "Attachment"}
                    </p>
                  </div>
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleTogglePin(pinnedMessage)}
                    aria-label="Unpin message"
                    className="rounded-lg p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}

            {/* Messages Feed */}
            <div
              ref={feedRef}
              onScroll={() => {
                const el = feedRef.current;
                if (!el) return;
                const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
                if (dist < 120) setShowScrollDown(false);
              }}
              className="relative flex-1 overflow-y-auto px-2 sm:px-4 py-4 space-y-1"
            >
              {loadingMessages ? (
                <div className="flex h-full items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : filteredMessages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center px-6">
                  <div className="mb-3 h-12 w-12 rounded-full bg-primary/15 flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {searchQuery ? "No matching messages found" : "No messages yet"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {searchQuery ? "Try a different keyword." : "Send the first message to start the group chat!"}
                  </p>
                </div>
              ) : (
                filteredMessages.map((msg, idx) => {
                  const prev = idx > 0 ? filteredMessages[idx - 1] : undefined;
                  const currentDay = formatDateDivider(msg.created_at);
                  const prevDay = prev ? formatDateDivider(prev.created_at) : null;
                  const showDivider = currentDay !== prevDay;

                  return (
                    <div key={msg.id}>
                      {showDivider && (
                        <div className="my-3 flex justify-center">
                          <span className="rounded-full border border-border bg-card px-3 py-0.5 text-[11px] font-medium text-muted-foreground">
                            {currentDay}
                          </span>
                        </div>
                      )}
                      <MessageBubble
                        message={msg}
                        repliedMessage={msg.reply_to_id ? messagesById.get(msg.reply_to_id) ?? null : null}
                        reactions={reactionsByMsg.get(msg.id) ?? []}
                        signedMediaUrl={msg.media_url ? signedUrls[msg.media_url] ?? null : null}
                        currentUserId={user.id}
                        isCurrentUserAdmin={isAdmin}
                        isSenderBanned={bannedUserIds.has(msg.user_id)}
                        onReply={(m) => {
                          setReplyTo(m);
                          textareaRef.current?.focus();
                        }}
                        onToggleReaction={handleToggleReaction}
                        onTogglePin={handleTogglePin}
                        onDelete={handleDelete}
                        onBanUser={(m) => setBanTarget(m)}
                        onUnbanUser={handleUnban}
                        onJumpToMessage={handleJumpToMessage}
                        onOpenLightbox={(url, name) => setLightbox({ url, name })}
                      />
                    </div>
                  );
                })
              )}

              {showScrollDown && (
                <button
                  type="button"
                  onClick={() => {
                    scrollToBottom(true);
                    setShowScrollDown(false);
                  }}
                  className="sticky bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-lg"
                >
                  <ArrowDown size={14} />
                  New messages
                </button>
              )}
            </div>

            {/* Composer Footer */}
            <div className="shrink-0 border-t border-border bg-card px-3 sm:px-4 py-2.5">
              {isCurrentUserBanned ? (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive">
                  <Ban size={15} />
                  You have been banned from sending messages in this community.
                </div>
              ) : (
                <>
              {/* Reply Preview */}
              {replyTo && (
                <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border-l-2 border-primary bg-muted/50 px-3 py-1.5 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-primary truncate">Replying to {replyTo.sender_name}</p>
                    <p className="text-muted-foreground truncate">
                      {replyTo.content || replyTo.media_name || "Attachment"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                    className="rounded-lg p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Pending File Preview */}
              {pendingFile && (
                <div className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {pendingPreview && getMediaKind(pendingFile.type) === "image" ? (
                      <img
                        src={pendingPreview}
                        alt={pendingFile.name}
                        className="h-11 w-11 rounded-lg object-cover border border-border shrink-0"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                        <FileText size={18} className="text-primary" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{pendingFile.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {(pendingFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={clearPendingFile}
                    className="rounded-lg p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* Emoji Picker */}
              {showEmojiPicker && (
                <div className="mb-2 flex flex-wrap gap-1.5 rounded-xl border border-border bg-popover p-2 shadow-md">
                  {COMPOSER_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setText((prev) => prev + emoji)}
                      className="rounded-lg p-1.5 text-lg hover:bg-muted transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={handleSend} className="flex items-end gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*,.pdf,.doc,.docx,.zip,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={sending}
                  aria-label="Attach photo, video or file"
                  className="h-10 w-10 shrink-0 rounded-xl border border-border bg-background flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
                >
                  <Paperclip size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker((v) => !v)}
                  disabled={sending}
                  aria-label="Insert emoji"
                  className="h-10 w-10 shrink-0 rounded-xl border border-border bg-background flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
                >
                  <Smile size={18} />
                </button>
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder="Write a message..."
                  className="flex-1 max-h-28 min-h-[40px] resize-none rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || (!text.trim() && !pendingFile)}
                  aria-label="Send message"
                  className="h-10 w-10 shrink-0 rounded-xl bg-primary flex items-center justify-center text-primary-foreground hover:opacity-90 disabled:opacity-40 transition-opacity"
                >
                  {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </form>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Admin Ban Confirmation Modal */}
      {banTarget && (
        <div
          onClick={() => !banning && setBanTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <div className="h-9 w-9 rounded-full bg-destructive/15 flex items-center justify-center">
                <Ban size={18} className="text-destructive" />
              </div>
              <h2 className="font-sans text-base font-bold text-foreground">
                Ban {banTarget.sender_name}?
              </h2>
            </div>
            <p className="text-xs text-muted-foreground mb-5 leading-relaxed">
              Banned members will no longer be able to send messages in the community chat.
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={banning}
                onClick={() => void handleConfirmBan(true)}
                className="w-full rounded-xl bg-destructive px-4 py-2.5 text-xs font-semibold text-destructive-foreground hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {banning ? "Banning..." : "Ban & Delete All Their Messages"}
              </button>
              <button
                type="button"
                disabled={banning}
                onClick={() => void handleConfirmBan(false)}
                className="w-full rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-destructive hover:bg-destructive/20 disabled:opacity-50 transition-colors"
              >
                Ban User Only
              </button>
              <button
                type="button"
                disabled={banning}
                onClick={() => setBanTarget(null)}
                className="w-full rounded-xl border border-border bg-background px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm p-4"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Close preview"
            className="absolute top-4 right-4 rounded-full bg-card border border-border p-2 text-foreground hover:bg-muted"
          >
            <X size={20} />
          </button>
          <img
            src={lightbox.url}
            alt={lightbox.name || "Photo preview"}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl border border-border object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}