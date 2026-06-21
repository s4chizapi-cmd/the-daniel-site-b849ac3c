import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { render } from "@react-email/render";
import React from "react";
import { TEMPLATES } from "./email-templates/registry";

export const broadcastClassReminder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // admin check
    const { data: isAdmin, error: roleErr } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleErr) throw new Error(roleErr.message);
    if (!isAdmin) throw new Error("Forbidden: admin only");

    const entry = TEMPLATES["class-reminder"];
    if (!entry) throw new Error("Template not found");

    const subject =
      typeof entry.subject === "function" ? entry.subject({}) : entry.subject;
    const Component = entry.component as React.ComponentType<any>;
    const element = React.createElement(Component, entry.previewData || {});
    const html = await render(element);
    const text = await render(element, { plainText: true });

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("broadcast_class_reminder", {
      p_subject: subject,
      p_html: html,
      p_text: text,
      p_label: "class-reminder",
    });
    if (error) throw new Error(error.message);
    const row = Array.isArray(data) ? data[0] : data;
    return { queued: row?.queued ?? 0, skipped: row?.skipped ?? 0 };
  });
