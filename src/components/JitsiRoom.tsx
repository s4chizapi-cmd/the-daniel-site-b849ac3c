import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface JitsiRoomProps {
  liveClassId: string;
  title: string;
  onClose: () => void;
}

export default function JitsiRoom({ liveClassId, title, onClose }: JitsiRoomProps) {
  const [displayName, setDisplayName] = useState<string>("Guest");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const name = data.user?.user_metadata?.full_name || data.user?.email?.split("@")[0] || "Guest";
      setDisplayName(name);
    });
  }, []);

  // Stable room name from class id — same room for everyone in this class
  const roomName = `thedaniel-live-${liveClassId.replace(/-/g, "")}`;
  const params = new URLSearchParams({
    "config.prejoinPageEnabled": "false",
    "config.disableDeepLinking": "true",
    "config.startWithAudioMuted": "true",
    "config.startWithVideoMuted": "true",
    "userInfo.displayName": displayName,
  });
  const src = `https://meet.jit.si/${roomName}#${params.toString()}&interfaceConfig.MOBILE_APP_PROMO=false`;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-background">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-3">
        <h2 className="truncate font-display text-base font-bold">🔴 {title}</h2>
        <button
          onClick={onClose}
          className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>
      <div className="relative flex-1 bg-black">
        {!loaded && (
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <div className="flex items-center gap-2 text-sm font-medium text-white/80">
              <Loader2 size={16} className="animate-spin text-primary" /> Joining live class...
            </div>
          </div>
        )}
        <iframe
          src={src}
          allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
          allowFullScreen
          onLoad={() => setLoaded(true)}
          className="h-full w-full border-0"
          title={title}
        />
      </div>
    </div>
  );
}
