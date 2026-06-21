import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Mail, Send, Users, Loader2, Activity, RefreshCw, CheckCircle2, XCircle, Clock, AlertTriangle } from "lucide-react";

type LogRow = {
  message_id: string;
  template_name: string;
  recipient_email: string;
  status: string;
  error_message: string | null;
  created_at: string;
};

const TEMPLATE = "class-reminder";

async function sendOne(recipient: string, name?: string) {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;
  if (!token) throw new Error("Not authenticated");
  const res = await fetch("/lovable/email/transactional/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      templateName: TEMPLATE,
      recipientEmail: recipient,
      idempotencyKey: `class-reminder-2026-06-22-${recipient}`,
      templateData: { name: name || "" },
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json();
}

export default function EmailBroadcastTab() {
  const [testEmail, setTestEmail] = useState("xbhiblackbox@gmail.com");
  const [sendingTest, setSendingTest] = useState(false);
  const [sendingAll, setSendingAll] = useState(false);
  const [progress, setProgress] = useState({ sent: 0, failed: 0, total: 0 });

  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const refreshLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const { data, error } = await supabase.rpc("admin_recent_email_log", { limit_count: 50 });
      if (error) throw error;
      setLogs((data || []) as LogRow[]);
    } catch (e: any) {
      toast.error(`Log load failed: ${e.message}`);
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    refreshLogs();
    const i = setInterval(refreshLogs, 5000);
    return () => clearInterval(i);
  }, [refreshLogs]);

  const handleTest = async () => {
    if (!testEmail.trim()) return toast.error("Enter an email");
    setSendingTest(true);
    try {
      await sendOne(testEmail.trim());
      toast.success(`Test email queued for ${testEmail}`);
      setTimeout(refreshLogs, 800);
    } catch (e: any) {
      toast.error(`Failed: ${e.message}`);
    } finally {
      setSendingTest(false);
    }
  };

  const handleSendAll = async () => {
    if (!confirm("Send Organic Growth Class #2 reminder to ALL registered users?")) return;
    setSendingAll(true);
    setProgress({ sent: 0, failed: 0, total: 0 });
    try {
      const { data, error } = await supabase.rpc("admin_list_users");
      if (error) throw error;
      const users = (data || []) as Array<{ user_id: string; email: string }>;
      const valid = users.filter((u) => u.email && u.email.includes("@"));
      setProgress({ sent: 0, failed: 0, total: valid.length });
      let sent = 0, failed = 0;
      for (const u of valid) {
        try {
          await sendOne(u.email);
          sent++;
        } catch {
          failed++;
        }
        setProgress({ sent, failed, total: valid.length });
        await new Promise((r) => setTimeout(r, 120));
      }
      toast.success(`Done — ${sent} queued, ${failed} failed`);
    } catch (e: any) {
      toast.error(`Failed: ${e.message}`);
    } finally {
      setSendingAll(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-card border rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Mail className="w-6 h-6 text-primary" />
          <div>
            <h2 className="text-xl font-bold">Organic Growth Class #2 Reminder</h2>
            <p className="text-sm text-muted-foreground">22 June 2026, 8:00 PM IST</p>
          </div>
        </div>

        <div className="bg-muted/30 rounded-lg p-4 text-sm space-y-1">
          <p><strong>Template:</strong> class-reminder</p>
          <p><strong>Subject:</strong> ⏰ Kal raat 8 baje — Organic Growth Class #2 LIVE</p>
          <p className="text-xs text-muted-foreground mt-2">⚠️ Email domain (notify.thedaniel.site) must be DNS-verified before delivery. Until then, emails are queued.</p>
        </div>
      </div>

      <div className="bg-card border rounded-2xl p-6 space-y-3">
        <h3 className="font-semibold flex items-center gap-2"><Send className="w-4 h-4" /> Step 1 — Test Send</h3>
        <input
          type="email"
          value={testEmail}
          onChange={(e) => setTestEmail(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg bg-background"
          placeholder="test@example.com"
        />
        <button
          onClick={handleTest}
          disabled={sendingTest}
          className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {sendingTest ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : "Send Test Email"}
        </button>
      </div>

      <div className="bg-card border rounded-2xl p-6 space-y-3">
        <h3 className="font-semibold flex items-center gap-2"><Users className="w-4 h-4" /> Step 2 — Send to All Users</h3>
        <p className="text-sm text-muted-foreground">After confirming the test email arrives, send to every registered user.</p>
        {progress.total > 0 && (
          <div className="text-sm bg-muted/30 rounded-lg p-3">
            Progress: <strong>{progress.sent}</strong> queued, <strong>{progress.failed}</strong> failed, of {progress.total}
          </div>
        )}
        <button
          onClick={handleSendAll}
          disabled={sendingAll}
          className="w-full bg-destructive text-destructive-foreground rounded-lg py-2.5 font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {sendingAll ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending to all…</> : "Send to ALL Users"}
        </button>
      </div>
    </div>
  );
}
