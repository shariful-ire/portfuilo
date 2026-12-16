"use client";
import { CustomContactsEditor } from "./custom-contacts-editor";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, fieldStyles } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { settingsInputSchema, type SettingsInput } from "@/lib/settings/schema";
import type { MediaItem } from "@/lib/media/list";
import { PresentationFields } from "./presentation-fields";
import { MediaManager } from "./media-manager";

const fields: { key: keyof SettingsInput; label: string; multiline?: boolean; required?: boolean }[] = [
  { key: "name", label: "Full name", required: true }, { key: "shortName", label: "Short name", required: true },
  { key: "headline", label: "Headline", required: true }, { key: "introduction", label: "Introduction", multiline: true, required: true }, { key: "biography", label: "Biography", multiline: true },
  { key: "webFocusTitle", label: "Web focus title (empty hides card)" }, { key: "webFocusDescription", label: "Web focus description", multiline: true },
  { key: "hardwareFocusTitle", label: "IoT / robotics focus title (empty hides card)" }, { key: "hardwareFocusDescription", label: "IoT / robotics focus description", multiline: true },
  { key: "university", label: "University" }, { key: "degree", label: "Degree wording" }, { key: "department", label: "Department wording" },
  { key: "city", label: "City" }, { key: "country", label: "Country" }, { key: "publicEmail", label: "Public contact email" },
  { key: "whatsapp", label: "WhatsApp number (+country code)" }, { key: "telegram", label: "Telegram username (@ optional)" },
  { key: "github", label: "GitHub URL · Home hero button and social link" }, { key: "linkedin", label: "LinkedIn profile HTTPS URL" }, { key: "availability", label: "Availability (leave empty to hide)" },
  { key: "siteTitle", label: "Site title", required: true }, { key: "siteDescription", label: "Site description", multiline: true, required: true },
];
export function SettingsForm({ initial, initialMedia, cloudinaryConfigured }: { initial: SettingsInput; initialMedia: MediaItem[]; cloudinaryConfigured: boolean }) {
  const [data, setData] = useState(initial);
  const [media, setMedia] = useState(initialMedia);
  const [saving, setSaving] = useState(false);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  return <div className="space-y-8"><section aria-labelledby="media-library-title" className="space-y-3"><div><h2 id="media-library-title" className="text-2xl font-semibold">Media library</h2><p className="mt-2 text-sm leading-6 text-muted">One dated list of uploaded files. Upload new assets from the clearly named sections below; use this list to preview or remove files.</p></div><MediaManager items={media} onChange={setMedia} configured={cloudinaryConfigured} disabled={saving || mediaBusy} onBusy={setMediaBusy} title="All uploaded media · manage files" uploadEnabled={false} /></section><form className="space-y-6" onSubmit={async (event) => {
    event.preventDefault(); setError(""); setMessage("");
    const parsed = settingsInputSchema.safeParse(data);
    if (!parsed.success) { setError(parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")); return; }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Settings were not saved.");
      setMessage("Settings saved and published."); router.refresh();
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Settings were not saved."); }
    finally { setSaving(false); }
  }}>
    <h2 className="text-xl font-semibold">Profile and site settings</h2><p className="text-sm leading-6 text-muted">Saving publishes these settings. Empty optional fields are hidden publicly. Administrator access is configured separately on the server.</p><p className="rounded-xl border border-border bg-surface p-4 text-sm leading-6 text-muted"><span className="font-medium text-foreground">Home hero actions:</span> Explore projects uses published projects; GitHub uses the URL in Contact &amp; Social Links; Resume and CV both use the PDF below.</p>
    <section aria-labelledby="resume-upload-heading" className="space-y-4 rounded-2xl border border-accent/30 bg-accent/5 p-5 sm:p-6"><div><p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Home hero · Resume and CV buttons</p><h3 id="resume-upload-heading" className="mt-2 text-xl font-semibold">Resume / CV PDF</h3><p className="mt-2 text-sm leading-6 text-muted">Upload a PDF here, select it, then save and publish the profile settings.</p></div><MediaManager items={media} onChange={setMedia} configured={cloudinaryConfigured} disabled={saving || mediaBusy} onBusy={setMediaBusy} kind="document" title="Choose a resume or CV PDF to upload" showLibrary={false} onUploaded={(item) => setData((current) => ({ ...current, cvMediaId: item.id }))} /><label htmlFor="cvMediaId" className="block text-sm">PDF shown by the hero Resume and CV buttons</label><select id="cvMediaId" value={data.cvMediaId} className={fieldStyles} onChange={(event) => setData({ ...data, cvMediaId: event.target.value })}><option value="">No resume selected</option>{data.cvMediaId && !media.some((item) => item.id === data.cvMediaId && item.state === "ready") && <option value={data.cvMediaId}>Current selection unavailable — choose another</option>}{media.filter((item) => item.state === "ready" && item.kind === "document").map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></section>
    <fieldset disabled={saving || mediaBusy} className="grid gap-6 sm:grid-cols-2">
      <CustomContactsEditor value={data.customContactsJson} onChange={(customContactsJson) => setData({ ...data, customContactsJson })} />
      <PresentationFields value={data.presentationJson} onChange={(presentationJson) => setData({ ...data, presentationJson })} media={media} renderUpload={(key, label) => <MediaManager items={media} onChange={setMedia} configured={cloudinaryConfigured} disabled={saving || mediaBusy} onBusy={setMediaBusy} kind="image" title={`Branding · ${label}`} showLibrary={false} onUploaded={(item) => setData((current) => ({ ...current, presentationJson: JSON.stringify({ ...JSON.parse(current.presentationJson), [key]: item.id }) }))} />} />
      {(["Profile", "Contact & Social Links", "Site metadata"] as const).map((group) => <fieldset key={group} className="grid gap-6 rounded-2xl border border-border p-5 sm:col-span-2 sm:grid-cols-2"><legend className="px-2 text-xl font-semibold">{group}</legend>{fields.filter(({ key }) => group === "Contact & Social Links" ? ["publicEmail", "whatsapp", "telegram", "github", "linkedin"].includes(key) : group === "Site metadata" ? ["siteTitle", "siteDescription"].includes(key) : !["publicEmail", "whatsapp", "telegram", "github", "linkedin", "siteTitle", "siteDescription"].includes(key)).map(({ key, label, multiline, required }) => <div key={key} className={multiline ? "sm:col-span-2" : ""}><label htmlFor={key} className="mb-2 block text-sm">{label}{required ? " *" : ""}</label>{multiline ? <Textarea id={key} name={key} required={required} value={data[key]} onChange={(event) => setData({ ...data, [key]: event.target.value })} /> : <Input id={key} name={key} required={required} value={data[key]} onChange={(event) => setData({ ...data, [key]: event.target.value })} />}</div>)}</fieldset>)}
      {([{ key: "photoMediaId", label: "Home hero · Profile portrait", kind: "image" }, { key: "sharingMediaId", label: "Social sharing · Link preview image", kind: "image" }] as const).map(({ key, label, kind }) => <div key={key} className="space-y-4 sm:col-span-2"><MediaManager items={media} onChange={setMedia} configured={cloudinaryConfigured} disabled={saving || mediaBusy} onBusy={setMediaBusy} kind={kind} title={`Upload · ${label}`} showLibrary={false} onUploaded={(item) => setData((current) => ({ ...current, [key]: item.id }))} /><label htmlFor={key} className="mb-2 block text-sm">{label}</label><select id={key} value={data[key]} className={fieldStyles} onChange={(event) => setData({ ...data, [key]: event.target.value })}><option value="">None (hide publicly)</option>{data[key] && !media.some((item) => item.id === data[key] && item.state === "ready") && <option value={data[key]}>Current selection unavailable — choose another</option>}{media.filter((item) => item.state === "ready" && item.kind === kind).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>)}
    </fieldset>
    {error && <p role="alert" className="text-sm text-red-300">{error}</p>}{message && <p role="status" className="text-sm text-accent">{message}</p>}
    <Button type="submit" disabled={saving || mediaBusy}>{saving ? "Saving…" : "Save and publish settings"}</Button>
  </form></div>;
}
