import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Save, ShieldCheck, Smartphone, Bitcoin, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getGatewaySettings, saveGatewaySettings } from "@/lib/gateway-settings.functions";
import type { PaymentProvider } from "@/lib/payment-verification";

export default function GatewaySettings() {
  const getSettings = useServerFn(getGatewaySettings);
  const settings = useQuery({ queryKey: ["admin_gateway_settings"], queryFn: () => getSettings() });
  if (settings.isPending) return <p className="py-4 text-muted-foreground">Loading payment settings…</p>;
  if (settings.error) return <p role="alert" className="text-destructive mb-6">Could not load secure settings.</p>;
  return <div className="mb-8 grid gap-4 md:grid-cols-2">{settings.data.map((gateway) => <GatewayForm key={`${gateway.provider}-${gateway.configured}-${gateway.enabled}-${gateway.mode}`} provider={gateway.provider} configured={gateway.configured} initialEnabled={gateway.enabled} initialMode={gateway.mode} />)}</div>;
}
function GatewayForm({ provider, configured, initialEnabled, initialMode }: { provider: PaymentProvider; configured: boolean; initialEnabled: boolean; initialMode: "test" | "live" }) {
  const save = useServerFn(saveGatewaySettings);
  const queryClient = useQueryClient();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [merchant, setMerchant] = useState("");
  const [zapKey, setZapKey] = useState("");
  const [mode, setMode] = useState<"test" | "live">(initialMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const crypto = provider === "oxapay";
  const title = crypto ? "Crypto" : "UPI";
  const inputClass = "mt-2 w-full rounded-md border border-input bg-background p-3 text-sm text-foreground";
  const persist = async (removeKey = false) => {
    setBusy(true); setError("");
    try {
      await save({ data: { provider, enabled, merchant, zapKey, mode, removeKey } });
      setMerchant(""); setZapKey("");
      if (removeKey) setEnabled(false);
      toast.success(removeKey ? `${title} key removed` : "Payment settings saved");
      await Promise.all([queryClient.invalidateQueries({ queryKey: ["admin_gateway_settings"] }), queryClient.invalidateQueries({ queryKey: ["admin_gateway_payments"] }), queryClient.invalidateQueries({ queryKey: ["payment_availability"] })]);
    } catch { setError("Could not save settings. Check the key and try again."); }
    finally { setBusy(false); }
  };
  return <form className="border border-border rounded-lg bg-card p-5" onSubmit={async (event) => {
    event.preventDefault(); await persist();
  }}>
    <div className="flex items-center justify-between gap-3 mb-5"><h3 className="flex items-center gap-2 font-semibold text-foreground">{crypto ? <Bitcoin size={18} /> : <Smartphone size={18} />}{title} Setup</h3><span className="text-xs text-muted-foreground">{configured ? "Keys saved" : "Not configured"}</span></div>
    <div className="space-y-4">
      {crypto ? <label className="block text-sm text-muted-foreground">Merchant API Key<input aria-label="Crypto Merchant API Key" type="password" autoComplete="new-password" maxLength={4096} value={merchant} disabled={busy} onChange={(e) => setMerchant(e.target.value)} placeholder={configured ? "Leave blank to keep saved key" : "Enter merchant API key"} className={inputClass} /></label> : <>
        <label className="block text-sm text-muted-foreground">Zap Key<input aria-label="UPI Zap Key" type="password" autoComplete="new-password" maxLength={4096} value={zapKey} disabled={busy} onChange={(e) => setZapKey(e.target.value)} placeholder={configured ? "Leave blank to keep saved key" : "Enter Zap Key"} className={inputClass} /></label>
        <Tabs value={mode} onValueChange={(value) => { if (value === "test" || value === "live") setMode(value); }}><TabsList className="w-full"><TabsTrigger value="test" disabled={busy} className="flex-1">Test</TabsTrigger><TabsTrigger value="live" disabled={busy} className="flex-1">Live</TabsTrigger></TabsList></Tabs>
        <p className="text-xs text-muted-foreground">{mode === "test" ? "Test transactions only · No course enrollment" : "Live transactions only · Verified automatic enrollment"}</p>
      </>}
      <div className="flex justify-between items-center gap-3"><label htmlFor={`${provider}-enabled`} className="text-sm text-foreground">Enable {title} payments</label><Switch id={`${provider}-enabled`} aria-label={`Enable ${title} payments`} checked={enabled} disabled={busy} onCheckedChange={setEnabled} /></div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Save />}{busy ? "Saving…" : `Save ${title} settings`}</Button>
      {configured && <Button type="button" variant="destructive" className="w-full" disabled={busy} onClick={() => {
        if (window.confirm(`Remove the ${title} key and disable ${title} payments? Pending payments may stop updating until a valid key is saved.`)) void persist(true);
      }}><Trash2 />Remove {title} key</Button>}
      <p className="flex gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0" />Keys are encrypted and never shown after saving.</p>
    </div>
  </form>;
}
