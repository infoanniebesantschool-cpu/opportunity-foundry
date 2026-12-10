import { useEffect, useState } from "react";
import { Loader2, QrCode, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { org } from "@/content/site";
import {
  defaultSiteContent,
  saveSiteContentSection,
  uploadSiteAsset,
  useSiteContent,
  type DonateDetailsContent,
} from "@/hooks/useSiteContent";
import { supabase } from "@/integrations/supabase/client";
import { mediaUrl } from "@/lib/cms";

export function DonationSettingsEditor() {
  const { content, refresh } = useSiteContent();
  const [form, setForm] = useState<DonateDetailsContent>(content.donate_details);
  const [saving, setSaving] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);

  useEffect(() => {
    setForm(content.donate_details);
  }, [content.donate_details]);

  const previewQr = form.upiQrUrl
    ? (mediaUrl(form.upiQrUrl) ?? form.upiQrUrl)
    : org.bank.upiQrUrl;

  const handleQrUpload = async (file: File) => {
    setUploadingQr(true);
    try {
      const publicUrl = await uploadSiteAsset(file, "qr");
      setForm((prev) => ({ ...prev, upiQrUrl: publicUrl }));
      toast.success("UPI QR code uploaded. Click Save Changes to publish.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload QR code.");
    } finally {
      setUploadingQr(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await supabase.auth.getUser();
      await saveSiteContentSection("donate_details", form, data.user?.id);
      await refresh();
      toast.success("Donation & payment settings saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save donation settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-foreground">Donation &amp; Payment Settings</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your UPI ID, UPI QR code image, bank transfer details, and the global donation popup.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-8 rounded-xl border border-border bg-card p-6 shadow-soft"
      >
        {/* Donation Popup Toggle */}
        <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Label htmlFor="donate-popup-toggle" className="text-base font-semibold">
                Automatic Donation Popup
              </Label>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Shows the welcome and exit-intent UPI/bank donation modal to visitors (never shown on /donate or /admin).
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <Switch
                id="donate-popup-toggle"
                checked={form.popupEnabled}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, popupEnabled: checked }))
                }
              />
              <span className="text-sm font-medium text-foreground">
                {form.popupEnabled ? "Enabled" : "Disabled"}
              </span>
            </div>
          </div>

          <div className="grid gap-4 pt-2 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="popup-title">Popup heading</Label>
              <Input
                id="popup-title"
                value={form.popupTitle}
                onChange={(e) => setForm((prev) => ({ ...prev, popupTitle: e.target.value }))}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="popup-desc">Popup description</Label>
              <Textarea
                id="popup-desc"
                rows={2}
                value={form.popupDescription}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, popupDescription: e.target.value }))
                }
              />
            </div>
          </div>
        </div>

        {/* UPI ID & QR Code */}
        <div className="space-y-4 border-t border-border pt-6">
          <h3 className="font-display text-lg text-foreground">UPI Details &amp; QR Code</h3>
          <div className="grid gap-6 md:grid-cols-[200px_1fr] md:items-start">
            <div className="flex flex-col items-center rounded-lg border border-border bg-background p-4 text-center">
              {previewQr ? (
                <img
                  src={previewQr}
                  alt="UPI QR code preview"
                  className="size-40 rounded-md object-contain"
                />
              ) : (
                <div className="flex size-40 flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-border bg-muted/40 text-xs text-muted-foreground">
                  <QrCode aria-hidden="true" className="size-7" />
                  No QR image
                </div>
              )}
              <p className="mt-2 text-[0.7rem] text-muted-foreground">
                {form.upiQrUrl ? "Custom uploaded QR" : "Default bundled QR"}
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="donate-upi-id">Official UPI ID</Label>
                <Input
                  id="donate-upi-id"
                  placeholder="e.g. amss@indianbk"
                  value={form.upiId ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, upiId: e.target.value.trim() || null }))
                  }
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="donate-qr-upload">Upload / Replace QR Code Image</Label>
                  {uploadingQr ? (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                      Uploading…
                    </span>
                  ) : null}
                  {form.upiQrUrl ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs"
                      onClick={() => setForm((prev) => ({ ...prev, upiQrUrl: null }))}
                    >
                      <RotateCcw aria-hidden="true" className="size-3" />
                      Revert to default QR
                    </Button>
                  ) : null}
                </div>
                <Input
                  id="donate-qr-upload"
                  type="file"
                  accept="image/*"
                  disabled={uploadingQr}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleQrUpload(file);
                    e.target.value = "";
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="donate-qr-url" className="text-xs text-muted-foreground">
                  Or paste QR image URL directly
                </Label>
                <Input
                  id="donate-qr-url"
                  className="h-9 text-xs"
                  placeholder="Leave blank to use default bundled QR image"
                  value={form.upiQrUrl ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, upiQrUrl: e.target.value.trim() || null }))
                  }
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bank Account Details */}
        <div className="space-y-4 border-t border-border pt-6">
          <h3 className="font-display text-lg text-foreground">Bank Account Details (NEFT / RTGS / CSR)</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="bank-account-name">Account Name</Label>
              <Input
                id="bank-account-name"
                required
                value={form.accountName}
                onChange={(e) => setForm((prev) => ({ ...prev, accountName: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank-name">Bank Name</Label>
              <Input
                id="bank-name"
                required
                value={form.bankName}
                onChange={(e) => setForm((prev) => ({ ...prev, bankName: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank-account-number">Account Number</Label>
              <Input
                id="bank-account-number"
                required
                value={form.accountNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, accountNumber: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank-ifsc">IFSC Code</Label>
              <Input
                id="bank-ifsc"
                required
                value={form.ifsc}
                onChange={(e) => setForm((prev) => ({ ...prev, ifsc: e.target.value }))}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="bank-branch">Branch Address</Label>
              <Input
                id="bank-branch"
                value={form.branch}
                onChange={(e) => setForm((prev) => ({ ...prev, branch: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank-pan">Society PAN (optional)</Label>
              <Input
                id="bank-pan"
                placeholder="Not published yet"
                value={form.societyPan ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, societyPan: e.target.value.trim() || null }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank-corporate-email">Corporate / CSR Contact Email</Label>
              <Input
                id="bank-corporate-email"
                type="email"
                value={form.corporateEmail}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, corporateEmail: e.target.value }))
                }
              />
            </div>
          </div>
        </div>

        {/* Donate Page Header */}
        <div className="space-y-4 border-t border-border pt-6">
          <h3 className="font-display text-lg text-foreground">Donate Page Intro</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="donate-hero-eyebrow">Eyebrow</Label>
              <Input
                id="donate-hero-eyebrow"
                value={form.heroEyebrow}
                onChange={(e) => setForm((prev) => ({ ...prev, heroEyebrow: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="donate-hero-title">Page heading</Label>
              <Input
                id="donate-hero-title"
                value={form.heroTitle}
                onChange={(e) => setForm((prev) => ({ ...prev, heroTitle: e.target.value }))}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="donate-hero-lead">Introductory paragraph</Label>
              <Textarea
                id="donate-hero-lead"
                rows={2}
                value={form.heroLead}
                onChange={(e) => setForm((prev) => ({ ...prev, heroLead: e.target.value }))}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setForm(defaultSiteContent.donate_details)}
          >
            <RotateCcw aria-hidden="true" />
            Reset to defaults
          </Button>
          <Button type="submit" disabled={saving || uploadingQr}>
            {saving ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : (
              <Save aria-hidden="true" />
            )}
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
