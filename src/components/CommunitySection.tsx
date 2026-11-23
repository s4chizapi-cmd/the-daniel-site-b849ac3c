import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquare, Users, Sparkles, ArrowRight } from "lucide-react";
import { communityMemberCountOptions } from "@/lib/community-stats";

type Preview = {
  id: string;
  user_id: string;
  sender_name: string;
  content: string | null;
  media_type: string | null;
  created_at: string;
  is_admin: boolean;
};

const previewText = (m: Preview) => {
  const text = (m.content || "").replace(/\s+/g, " ").trim();
  if (text) return text.length > 90 ? `${text.slice(0, 90)}…` : text;
  if (m.media_type === "image") return "📷 Photo";
  if (m.media_type === "video") return "🎬 Video";
  return "📎 Attachment";
};

const CommunitySection = () => {
  const { data: memberCount } = useQuery(communityMemberCountOptions);
  const { data } = useQuery({
    queryKey: ["community_section_stats"],
    staleTime: 60_000,
    gcTime: 10 * 60_000,
    queryFn: async () => {
      const { data: rows, count } = await supabase
        .from("community_messages")
        .select("id,user_id,sender_name,content,media_type,created_at,is_admin", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(60);
      const list = (rows || []) as Preview[];
      return {
        total: count ?? 0,
        recent: list.slice(0, 4),
      };
    },
  });

  const total = data?.total ?? 0;
  const members = memberCount == null ? "—" : memberCount.toLocaleString();
  const recent = data?.recent ?? [];

  return (
    <section className="py-20 px-6 sm:px-10 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[1px] luxury-line opacity-20" />

      <div className="mx-auto max-w-7xl relative">
        <div className="text-center mb-14">
          <p className="text-[11px] font-bold tracking-[0.5em] uppercase text-primary mb-6">— Community</p>
          <h2 className="font-display text-5xl sm:text-6xl text-foreground">
            Chat With The <span className="text-gradient italic">Crew</span>
          </h2>
          <p className="mt-6 max-w-xl mx-auto text-[15px] text-muted-foreground/80 font-light leading-relaxed">
            One group chat for every INFLUENIX member. Ask questions, share your wins,
            post photos and files, and talk to other creators in real time.
          </p>
          <div className="luxury-line w-32 mx-auto mt-10 opacity-40" />
        </div>

        <div className="grid gap-8 lg:grid-cols-5 items-stretch">
          {/* Left: pitch + stats + CTA */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="glass-card rounded-2xl p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="h-10 w-10 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                  <Sparkles size={17} className="text-primary" />
                </div>
                <p className="text-[10px] font-bold tracking-[0.35em] uppercase text-primary">What You Can Do</p>
              </div>
              <ul className="space-y-3 text-[14px] text-foreground/80">
                {[
                  "Message every member instantly",
                  "Send photos, videos, PDFs and files",
                  "Reply, react with emoji and search",
                  "Get pinned announcements from admins",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <span className="mt-[7px] h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <MessageSquare size={14} className="text-primary" />
                  <span className="text-[10px] font-bold tracking-[0.25em] uppercase">Messages</span>
                </div>
                <p className="font-display text-3xl font-extrabold text-foreground">{total}</p>
              </div>
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <Users size={14} className="text-primary" />
                  <span className="text-[10px] font-bold tracking-[0.25em] uppercase">Members</span>
                </div>
                <p className="font-display text-3xl font-extrabold text-foreground">{members}</p>
              </div>
            </div>

            <Link
              to="/community"
              className="group inline-flex items-center justify-center gap-2 rounded-full gradient-cta px-7 py-4 text-[15px] font-bold text-primary-foreground shadow-lg transition-transform hover:scale-[1.02]"
            >
              Open Community Chat
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Right: live-looking chat preview */}
          <div className="lg:col-span-3 glass-card rounded-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                  <Users size={15} className="text-primary" />
                </div>
                <div>
                  <p className="text-[13px] font-bold text-foreground leading-none">INFLUENIX Group Chat</p>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-none">
                    {members} members · {" "}
                    {total} message{total === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            </div>

            <div className="flex-1 p-5 space-y-4 min-h-[240px]">
              {recent.length > 0 ? (
                recent.map((m) => (
                  <div key={m.id} className="flex items-start gap-3">
                    <div className="h-8 w-8 shrink-0 rounded-full border border-border bg-primary/10 flex items-center justify-center text-[11px] font-bold text-primary">
                      {(m.sender_name || "M").slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-foreground/90">
                        {m.sender_name}
                        {m.is_admin && (
                          <span className="ml-2 rounded-full border border-primary/40 px-2 py-[1px] text-[9px] uppercase tracking-wider text-primary">
                            Admin
                          </span>
                        )}
                      </p>
                      <p className="text-[13px] text-muted-foreground break-words">{previewText(m)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <div className="h-12 w-12 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center mb-4">
                    <MessageSquare size={20} className="text-primary" />
                  </div>
                  <p className="text-[14px] text-foreground/80 font-medium">The chat is empty right now</p>
                  <p className="text-[13px] text-muted-foreground mt-1">Be the first to say something.</p>
                </div>
              )}
            </div>

            <div className="border-t border-border px-5 py-4 flex items-center justify-between gap-4">
              <p className="text-[12px] text-muted-foreground">Sign in to send messages and files.</p>
              <Link to="/community" className="text-[13px] font-bold text-primary hover:underline whitespace-nowrap">
                Join the chat →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CommunitySection;
