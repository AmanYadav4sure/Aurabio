"use client";

import { useEffect, useState } from "react";
import { useActionState } from "react";

import { DarkButton, DarkInput, DarkSelect, DarkTextarea, FieldShell, ToggleField } from "@/components/dashboard/form-controls";
import { claimHandle, toggleDiscovery, togglePublish, toggleVisibility, updateProfileBasics, type ProfileActionState } from "./actions";
import { PROFILE_CATEGORIES, categoryLabel } from "@/lib/profile-document";

const initial: ProfileActionState = { ok: false, message: "" };

export function ProfileForm({
  profile,
  doc,
}: {
  profile: {
    username: string | null;
    display_name: string;
    is_published: boolean;
    is_visible: boolean;
    discoverable: boolean;
    hasUnpublishedChanges: boolean;
  };
  doc: {
    headline: string;
    bio: string;
    category: string;
    avatarUrl: string;
    bannerUrl: string;
  };
}) {
  const [basicsState, basicsAction, basicsPending] = useActionState(updateProfileBasics, initial);
  const [handleState, handleAction, handlePending] = useActionState(claimHandle, initial);
  const [publishState, setPublishPending] = useState<string | null>(null);
  const [publishMessage, setPublishMessage] = useState<string | null>(null);

  const [username, setUsername] = useState(profile.username ?? "");
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [headline, setHeadline] = useState(doc.headline);
  const [bio, setBio] = useState(doc.bio);
  const [category, setCategory] = useState(doc.category);
  const [avatarUrl, setAvatarUrl] = useState(doc.avatarUrl);
  const [bannerUrl, setBannerUrl] = useState(doc.bannerUrl);
  const [visible, setVisible] = useState(profile.is_visible);
  const [published, setPublished] = useState(profile.is_published);
  const [discoverable, setDiscoverable] = useState(profile.discoverable);
  const [hasChanges, setHasChanges] = useState(profile.hasUnpublishedChanges);

  useEffect(() => {
    if (basicsState.ok) {
      // reset dirty tracking implicitly by keeping values
    }
  }, [basicsState]);

  const dirty =
    displayName !== profile.display_name ||
    headline !== doc.headline ||
    bio !== doc.bio ||
    category !== doc.category ||
    avatarUrl !== doc.avatarUrl ||
    bannerUrl !== doc.bannerUrl;

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5">
        <h2 className="text-sm font-medium text-[#141710]">Handle</h2>
        <form action={handleAction} className="mt-3 flex flex-wrap items-end gap-3">
          <div className="min-w-[12rem] flex-1">
            <FieldShell label="Username" hint="3-20 characters, lowercase letters, numbers, underscores.">
              <DarkInput
                name="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="your-handle"
              />
            </FieldShell>
          </div>
          <DarkButton type="submit" variant="primary" disabled={handlePending}>
            {handlePending ? "Saving…" : "Claim handle"}
          </DarkButton>
        </form>
        {handleState.message ? (
          <p className={`mt-2 text-xs ${handleState.ok ? "text-[#216b2b]" : "text-[#af3030]"}`}>
            {handleState.message}
          </p>
        ) : null}
      </section>

      <form action={basicsAction} className="space-y-6">
        <section className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5 space-y-4">
          <h2 className="text-sm font-medium text-[#141710]">Profile details</h2>
          <FieldShell label="Display name">
            <DarkInput
              name="displayName"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              maxLength={60}
            />
          </FieldShell>
          {basicsState.fieldErrors?.displayName ? (
            <p className="text-xs text-[#af3030]">{basicsState.fieldErrors.displayName}</p>
          ) : null}

          <FieldShell label="Headline">
            <DarkInput
              name="headline"
              value={headline}
              onChange={(event) => setHeadline(event.target.value)}
              maxLength={80}
              placeholder="What you do in one line"
            />
          </FieldShell>

          <FieldShell label="Biography">
            <DarkTextarea
              name="bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              maxLength={280}
              placeholder="A short introduction"
            />
          </FieldShell>

          <FieldShell label="Category">
            <DarkSelect
              name="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="" className="bg-[#fffef6]">
                No category
              </option>
              {PROFILE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[#fffef6]">
                  {categoryLabel(cat)}
                </option>
              ))}
            </DarkSelect>
          </FieldShell>

          <FieldShell label="Avatar URL">
            <DarkInput
              name="avatarUrl"
              value={avatarUrl}
              onChange={(event) => setAvatarUrl(event.target.value)}
              placeholder="https:// or /api/media/..."
            />
          </FieldShell>

          <FieldShell label="Banner URL">
            <DarkInput
              name="bannerUrl"
              value={bannerUrl}
              onChange={(event) => setBannerUrl(event.target.value)}
              placeholder="https:// or /api/media/..."
            />
          </FieldShell>

          <div className="flex items-center justify-between gap-3 pt-2">
            <DarkButton type="submit" variant="primary" disabled={basicsPending}>
              {basicsPending ? "Saving…" : "Save changes"}
            </DarkButton>
            {basicsState.message ? (
              <span className={`text-xs ${basicsState.ok ? "text-[#216b2b]" : "text-[#af3030]"}`}>
                {basicsState.message}
              </span>
            ) : null}
            {dirty ? (
              <span className="text-xs text-amber-200">Unsaved changes</span>
            ) : null}
          </div>
        </section>
      </form>

      <section className="rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5 space-y-4">
        <h2 className="text-sm font-medium text-[#141710]">Visibility and publishing</h2>
        <ToggleField
          label="Visible on the web"
          hint="Turn this off to hide the page without deleting it."
          checked={visible}
          onChange={async (next) => {
            setVisible(next);
            const result = await toggleVisibility(next);
            if (!result.ok) setVisible(!next);
          }}
        />
        <ToggleField
          label="Show in Explore"
          hint="Lets other people find your page in the public directory. Turn off to keep the page public but unlisted."
          checked={discoverable}
          onChange={async (next) => {
            setDiscoverable(next);
            const result = await toggleDiscovery(next);
            if (!result.ok) setDiscoverable(!next);
          }}
        />
        <div className="flex flex-wrap items-center gap-3">
          <DarkButton
            variant={published ? "secondary" : "primary"}
            disabled={publishState !== null}
            onClick={async () => {
              const target = published && !hasChanges ? false : true;
              setPublishPending("working");
              setPublishMessage(null);
              try {
                const result = await togglePublish(target);
                if (result.ok) {
                  setPublished(target);
                  if (target) setHasChanges(false);
                }
                setPublishMessage(result.message || null);
              } catch {
                setPublishMessage("Could not reach the server. Try again.");
              } finally {
                setPublishPending(null);
              }
            }}
          >
            {publishState
              ? "Working…"
              : published && !hasChanges
                ? "Unpublish"
                : published
                  ? "Publish changes"
                  : "Publish"}
          </DarkButton>
          <span className="text-xs text-[#52604e]">
            {!published
              ? "Profile is a draft."
              : hasChanges
                ? "Your live page still shows the last published version."
                : "Profile is live."}
          </span>
          {publishMessage ? (
            <span className="text-xs text-[#354b34]" role="status">
              {publishMessage}
            </span>
          ) : null}
        </div>
      </section>
    </div>
  );
}

