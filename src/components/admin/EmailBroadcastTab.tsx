import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Mail, Send, Users, Loader2, Activity, RefreshCw, CheckCircle2, XCircle, Clock, AlertTriangle } from "lucide-react";
import { broadcastClassReminder } from "@/lib/admin-broadcast.functions";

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
  const [lastBroadcast, setLastBroadcast] = useState<{ queued: number; skipped: number } | null>(null);
  const broadcast = useServerFn(broadcastClassReminder);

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

      <div className="bg-card border rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2"><Activity className="w-4 h-4" /> Email Status (latest 50)</h3>
          <button
            onClick={refreshLogs}
            disabled={loadingLogs}
            className="text-xs px-2 py-1 rounded border hover:bg-muted/50 flex items-center gap-1 disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${loadingLogs ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
        {(() => {
          const counts = logs.reduce(
            (acc, l) => { acc[l.status] = (acc[l.status] || 0) + 1; return acc; },
            {} as Record<string, number>,
          );
          const sent = counts["sent"] || 0;
          const pending = counts["pending"] || 0;
          const failed = (counts["dlq"] || 0) + (counts["failed"] || 0) + (counts["bounced"] || 0) + (counts["complained"] || 0);
          const suppressed = counts["suppressed"] || 0;
          return (
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="bg-green-500/10 text-green-700 dark:text-green-400 rounded-lg p-2"><div className="text-lg font-bold">{sent}</div>Sent</div>
              <div className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 rounded-lg p-2"><div className="text-lg font-bold">{pending}</div>Pending</div>
              <div className="bg-red-500/10 text-red-700 dark:text-red-400 rounded-lg p-2"><div className="text-lg font-bold">{failed}</div>Failed</div>
              <div className="bg-muted rounded-lg p-2"><div className="text-lg font-bold">{suppressed}</div>Suppressed</div>
            </div>
          );
        })()}
        <div className="max-h-96 overflow-y-auto border rounded-lg divide-y">
          {logs.length === 0 && !loadingLogs && (
            <div className="p-4 text-sm text-muted-foreground text-center">No email activity yet. Send a test email to see it here.</div>
          )}
          {logs.map((l) => {
            const Icon =
              l.status === "sent" ? CheckCircle2 :
              l.status === "pending" ? Clock :
              l.status === "suppressed" ? AlertTriangle :
              XCircle;
            const color =
              l.status === "sent" ? "text-green-600 dark:text-green-400" :
              l.status === "pending" ? "text-yellow-600 dark:text-yellow-400" :
              l.status === "suppressed" ? "text-muted-foreground" :
              "text-red-600 dark:text-red-400";
            return (
              <div key={l.message_id} className="p-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${color}`} />
                    <span className={`font-semibold uppercase ${color}`}>{l.status}</span>
                    <span className="truncate text-foreground">{l.recipient_email}</span>
                  </div>
                  <span className="text-muted-foreground shrink-0">{new Date(l.created_at).toLocaleString()}</span>
                </div>
                <div className="text-muted-foreground pl-6">
                  <span className="font-mono">{l.template_name}</span>
                  {l.error_message && (
                    <div className="mt-1 text-red-600 dark:text-red-400 break-words">⚠️ {l.error_message}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
