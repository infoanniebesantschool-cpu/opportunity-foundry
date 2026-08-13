import { useState, type ReactNode } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { track, type AnalyticsEvent } from "@/lib/analytics";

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

export function EnquiryForm({
  fields,
  submitLabel,
  event,
  successTitle,
  successBody,
  footer,
}: {
  fields: FieldDef[];
  submitLabel: string;
  event: AnalyticsEvent;
  successTitle: string;
  successBody: string;
  footer?: ReactNode;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "submitting" | "done">("idle");

  if (state === "done") {
    return (
      <div role="status" className="rounded-lg border border-leaf/40 bg-leaf/10 p-8 text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-9 text-leaf" />
        <h3 className="mt-4 font-display text-xl text-foreground">{successTitle}</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{successBody}</p>
        {footer ? <div className="mt-6">{footer}</div> : null}
      </div>
    );
  }

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const errs = validate(fields, values);
        setErrors(errs);
        if (Object.keys(errs).length > 0) {
          const first = document.getElementById(`field-${Object.keys(errs)[0]}`);
          first?.focus();
          return;
        }
        setState("submitting");
        track(event, { fields: fields.length });
        // No backend is connected yet. Enquiries are acknowledged locally and
        // the visitor is given direct contact routes; wire a server function
        // or CRM here when the organisation selects one.
        window.setTimeout(() => setState("done"), 600);
      }}
    >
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
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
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
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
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
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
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
