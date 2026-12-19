import { useEffect, useState } from "react";
import { CheckCircle2, Phone, Printer, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useLanguage } from "@/lib/i18n";

const STORAGE_KEY = "abs_admission_checklist_v1";

const CHECKLIST_IDS = [
  "udid",
  "residence-aadhaar",
  "photo",
  "ration-samagra",
  "bank",
  "mobile",
] as const;

export function AdmissionChecklist() {
  const { content } = useSiteContent();
  const { t } = useLanguage();
  const niramayaPhone = content.contact_info.niramayaPhone;
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          setChecked(parsed as Record<string, boolean>);
        }
      }
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }, [checked, hydrated]);

  const completed = CHECKLIST_IDS.filter((id) => Boolean(checked[id])).length;
  const pct = Math.round((completed / CHECKLIST_IDS.length) * 100);
  const allDone = completed === CHECKLIST_IDS.length;

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-soft md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground" aria-live="polite">
            {t.checklist.readyCount(completed, CHECKLIST_IDS.length)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{t.checklist.savedLocally}</p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          {completed > 0 ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setChecked({})}>
              <RotateCcw aria-hidden="true" className="size-3.5" />
              {t.checklist.reset}
            </Button>
          ) : null}
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
            <Printer aria-hidden="true" className="size-3.5" />
            {t.checklist.print}
          </Button>
        </div>
      </div>

      <Progress value={pct} aria-label={`${pct}%`} className="mt-4 h-2" />

      <ul className="mt-6 divide-y divide-border">
        {CHECKLIST_IDS.map((id) => {
          const item = t.checklist.items[id];
          if (!item) return null;
          const isChecked = Boolean(checked[id]);
          const inputId = `checklist-${id}`;
          return (
            <li key={id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
              <Checkbox
                id={inputId}
                checked={isChecked}
                onCheckedChange={(val) => setChecked((prev) => ({ ...prev, [id]: val === true }))}
                className="mt-0.5"
              />
              <div className="min-w-0">
                <Label
                  htmlFor={inputId}
                  className={`cursor-pointer text-sm font-semibold ${
                    isChecked ? "text-muted-foreground line-through" : "text-foreground"
                  }`}
                >
                  {item.label}
                </Label>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.hint}</p>
              </div>
            </li>
          );
        })}
      </ul>

      {allDone ? (
        <div className="mt-6 flex items-center gap-2 rounded-lg border border-leaf/35 bg-leaf/10 px-4 py-3 text-sm font-medium text-foreground">
          <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-leaf" />
          {t.checklist.allDone}
        </div>
      ) : null}

      <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
        {t.checklist.note}
        {niramayaPhone ? (
          <>
            {" "}
            {t.checklist.niramayaPrefix}{" "}
            <a
              href={`tel:${niramayaPhone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              <Phone aria-hidden="true" className="size-3" />
              {niramayaPhone}
            </a>
            .
          </>
        ) : null}
      </p>
    </div>
  );
}
