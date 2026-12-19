import { useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Loader2, MessageCircle, Phone } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSiteContent } from "@/hooks/useSiteContent";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { track, type AnalyticsEvent } from "@/lib/analytics";

export type EnquiryType = "contact" | "csr" | "volunteer" | "in_kind";

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  required?: boolean;
  options?: string[];
  placeholder?: string;
  maxLength?: number;
};

const base = z.string().trim();
const emailSchema = base.email({ message: "Enter a valid email address" }).max(255);
const phoneSchema = base
  .min(7, { message: "Enter a valid phone number" })
  .max(20)
  .regex(/^[0-9+\-\s()]+$/, { message: "Enter a valid phone number" });

function validate(fields: FieldDef[], values: Record<string, string>) {
  const errors: Record<string, string> = {};
  for (const f of fields) {
    const raw = (values[f.name] ?? "").trim();
    if (f.required && !raw) {
      errors[f.name] = `${f.label} is required`;
      continue;
    }
    if (!raw) continue;
    if (raw.length > (f.maxLength ?? 1000)) {
      errors[f.name] = `${f.label} must be under ${f.maxLength ?? 1000} characters`;
      continue;
    }
    if (f.type === "email") {
      const r = emailSchema.safeParse(raw);
      if (!r.success) errors[f.name] = r.error.issues[0]?.message ?? "Invalid value";
    }
    if (f.type === "tel") {
      const r = phoneSchema.safeParse(raw);
      if (!r.success) errors[f.name] = r.error.issues[0]?.message ?? "Invalid value";
    }
  }
  return errors;
}

function buildEnquiryPayload(
  enquiryType: EnquiryType,
  fields: FieldDef[],
  values: Record<string, string>,
  honeypot: string,
) {
  const trimmed = (key: string) => (values[key] ?? "").trim();
  const topicKey = ["topic", "project", "role", "category"].find((k) => trimmed(k));
  const reservedKeys = new Set(["name", "email", "phone", "organisation", "message", ...(topicKey ? [topicKey] : [])]);

  const details: Record<string, Json> = {};
  for (const f of fields) {
    if (reservedKeys.has(f.name)) continue;
    const val = trimmed(f.name);
    if (val) details[f.label] = val;
  }

  return {
    enquiry_type: enquiryType,
    name: trimmed("name"),
    email: trimmed("email") || null,
    phone: trimmed("phone") || null,
    organisation: trimmed("organisation") || null,
    topic: topicKey ? trimmed(topicKey) : null,
    message: trimmed("message"),
    details,
    website: honeypot,
  };
}

export function EnquiryForm({
  enquiryType,
  fields,
  submitLabel,
  event,
  successTitle,
  successBody,
  footer,
}: {
  enquiryType: EnquiryType;
  fields: FieldDef[];
  submitLabel: string;
  event: AnalyticsEvent;
  successTitle: string;
  successBody: string;
  footer?: ReactNode;
}) {
  const { primaryPhone, primaryPhoneHref, whatsappUrl } = useSiteContent();
  const [values, setValues] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "submitting" | "done">("idle");

  if (state === "done") {
    return (
      <div role="status" className="rounded-lg border border-leaf/40 bg-leaf/10 p-8 text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-9 text-leaf" />
        <h3 className="mt-4 font-display text-xl text-foreground">{successTitle}</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{successBody}</p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-5"
          onClick={() => {
            setValues({});
            setHoneypot("");
            setErrors({});
            setSubmitError(null);
            setState("idle");
          }}
        >
          Send another enquiry
        </Button>
        {footer ? <div className="mt-6">{footer}</div> : null}
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errs = validate(fields, values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const first = document.getElementById(`field-${Object.keys(errs)[0]}`);
      first?.focus();
      return;
    }

    setState("submitting");
    const payload = buildEnquiryPayload(enquiryType, fields, values, honeypot);
    const { error } = await supabase.from("enquiries").insert(payload);

    if (error) {
      setState("idle");
      setSubmitError(
        "We couldn't save your enquiry right now. Please reach the office directly using phone or WhatsApp below so nothing is missed.",
      );
      return;
    }

    track(event, { enquiry_type: enquiryType, fields: fields.length });
    setState("done");
  };

  const whatsappFallbackMsg = `Hello, I tried submitting an enquiry (${enquiryType.replace("_", " ")}) on the website.\nName: ${(values["name"] ?? "").trim() || "—"}\nMessage: ${(values["message"] ?? "").trim() || "—"}`;

  return (
    <form noValidate className="space-y-5" onSubmit={(e) => void handleSubmit(e)}>
      {submitError ? (
        <div
          role="alert"
          className="space-y-3 rounded-lg border border-destructive/35 bg-destructive/10 p-4 text-sm text-foreground"
        >
          <p className="flex items-start gap-2 font-medium">
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
            <span>{submitError}</span>
          </p>
          <div className="flex flex-wrap gap-2 pl-6">
            <Button asChild size="sm" variant="outline">
              <a href={whatsappUrl(whatsappFallbackMsg)} target="_blank" rel="noreferrer noopener">
                <MessageCircle aria-hidden="true" />
                Send via WhatsApp
              </a>
            </Button>
            {primaryPhone ? (
              <Button asChild size="sm" variant="outline">
                <a href={primaryPhoneHref}>
                  <Phone aria-hidden="true" />
                  Call {primaryPhone}
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((f) => {
          const id = `field-${f.name}`;
          const err = errors[f.name];
          const describedBy = err ? `${id}-error` : undefined;
          const span = f.type === "textarea" ? "sm:col-span-2" : "";
          return (
            <div key={f.name} className={span}>
              <Label htmlFor={id}>
                {f.label}
                {f.required ? (
                  <span className="text-destructive" aria-hidden="true">
                    {" "}
                    *
                  </span>
                ) : (
                  <span className="ml-1 text-xs font-normal text-muted-foreground">(optional)</span>
                )}
              </Label>
              {f.type === "textarea" ? (
                <Textarea
                  id={id}
                  name={f.name}
                  rows={5}
                  maxLength={f.maxLength ?? 1000}
                  required={f.required}
                  aria-invalid={!!err}
                  aria-describedby={describedBy}
                  placeholder={f.placeholder}
                  className="mt-2"
                  value={values[f.name] ?? ""}
                  onChange={(e) => {
                    setValues((v) => ({ ...v, [f.name]: e.target.value }));
                    setErrors((prev) => ({ ...prev, [f.name]: "" }));
                  }}
                />
              ) : f.type === "select" ? (
                <select
                  id={id}
                  name={f.name}
                  required={f.required}
                  aria-invalid={!!err}
                  aria-describedby={describedBy}
                  className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                  value={values[f.name] ?? ""}
                  onChange={(e) => {
                    setValues((v) => ({ ...v, [f.name]: e.target.value }));
                    setErrors((prev) => ({ ...prev, [f.name]: "" }));
                  }}
                >
                  <option value="">Please choose…</option>
                  {f.options?.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id={id}
                  name={f.name}
                  type={f.type ?? "text"}
                  maxLength={f.maxLength ?? 200}
                  required={f.required}
                  aria-invalid={!!err}
                  aria-describedby={describedBy}
                  placeholder={f.placeholder}
                  className="mt-2 h-11"
                  value={values[f.name] ?? ""}
                  onChange={(e) => {
                    setValues((v) => ({ ...v, [f.name]: e.target.value }));
                    setErrors((prev) => ({ ...prev, [f.name]: "" }));
                  }}
                />
              )}
              {err ? (
                <p id={`${id}-error`} className="mt-2 text-sm font-medium text-destructive">
                  {err}
                </p>
              ) : null}
            </div>
          );
        })}

        <div aria-hidden="true" className="hidden">
          <Label htmlFor={`field-website-${enquiryType}`}>Leave this field empty</Label>
          <Input
            id={`field-website-${enquiryType}`}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" size="lg" disabled={state === "submitting"}>
        {state === "submitting" ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
        {submitLabel}
      </Button>
      <p className="text-xs leading-relaxed text-muted-foreground">
        We use your details only to respond to this enquiry. We never publish personal information. See our{" "}
        <a href="/privacy" className="underline hover:text-foreground">
          privacy notice
        </a>
        .
      </p>
    </form>
  );
}
