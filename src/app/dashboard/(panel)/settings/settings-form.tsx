"use client";

import { SignOutButton } from "@clerk/nextjs";
import { useActionState, useState } from "react";

import {
  DarkButton,
  DarkInput,
  ToggleField,
} from "@/components/dashboard/form-controls";
import {
  deleteAccountAction,
  updateNotificationsAction,
  type SettingsActionState,
} from "./actions";
import {
  toggleDiscovery,
  togglePublish,
  toggleVisibility,
} from "../profile/actions";

const initial: SettingsActionState = { ok: false, message: "" };

export function SettingsForm({
  profile,
  prefs,
}: {
  profile: {
    username: string | null;
    isVisible: boolean;
    isPublished: boolean;
    discoverable: boolean;
  };
  prefs: {
    securityAlerts: boolean;
    productUpdates: boolean;
    weeklyDigest: boolean;
  };
}) {
  const [visible, setVisible] = useState(profile.isVisible);
  const [published, setPublished] = useState(profile.isPublished);
  const [discoverable, setDiscoverable] = useState(profile.discoverable);
  const [notice, setNotice] = useState("");
  const [notificationsState, notificationsAction, notificationsPending] =
    useActionState(updateNotificationsAction, initial);
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteAccountAction,
    initial,
  );

  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5">
        <div>
          <h2 className="text-sm font-medium text-[#141710]">Privacy and discovery</h2>
          <p className="mt-1 text-xs text-[#52604e]">
            These controls are the same as the ones on your profile page.
          </p>
        </div>

        <ToggleField
          label="Visible on the web"
          hint="Turn off to hide the page without deleting it."
          checked={visible}
          onChange={async (next) => {
            setVisible(next);
            const result = await toggleVisibility(next);
            if (!result.ok) {
              setVisible(!next);
              setNotice(result.message);
            }
          }}
        />

        <ToggleField
          label="Published"
          hint="Publishing snapshots your latest saved content for visitors."
          checked={published}
          onChange={async (next) => {
            setPublished(next);
            const result = await togglePublish(next);
            if (!result.ok) {
              setPublished(!next);
              setNotice(result.message);
            }
          }}
        />

        <ToggleField
          label="Show in Explore"
          hint="Turn off to keep the page public but unlisted."
          checked={discoverable}
          onChange={async (next) => {
            setDiscoverable(next);
            const result = await toggleDiscovery(next);
            if (!result.ok) {
              setDiscoverable(!next);
              setNotice(result.message);
            }
          }}
        />

        {notice ? <p className="text-xs text-amber-200">{notice}</p> : null}
      </section>

      <form action={notificationsAction} className="space-y-4 rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5">
        <div>
          <h2 className="text-sm font-medium text-[#141710]">Notifications</h2>
          <p className="mt-1 text-xs text-[#52604e]">
            Stored with your profile. Security alerts are always recommended.
          </p>
        </div>

        <label className="flex items-start gap-2.5 text-sm text-[#354b34]">
          <input
            type="checkbox"
            name="securityAlerts"
            defaultChecked={prefs.securityAlerts}
            className="mt-0.5 size-4 rounded border-[#c8d7be] bg-[#fffef6]"
          />
          <span>
            Security alerts
            <span className="block text-xs text-[#62705e]">
              Sign-in and account changes.
            </span>
          </span>
        </label>

        <label className="flex items-start gap-2.5 text-sm text-[#354b34]">
          <input
            type="checkbox"
            name="productUpdates"
            defaultChecked={prefs.productUpdates}
            className="mt-0.5 size-4 rounded border-[#c8d7be] bg-[#fffef6]"
          />
          <span>
            Product updates
            <span className="block text-xs text-[#62705e]">
              Occasional changes to the editor and platform.
            </span>
          </span>
        </label>

        <label className="flex items-start gap-2.5 text-sm text-[#354b34]">
          <input
            type="checkbox"
            name="weeklyDigest"
            defaultChecked={prefs.weeklyDigest}
            className="mt-0.5 size-4 rounded border-[#c8d7be] bg-[#fffef6]"
          />
          <span>
            Weekly digest
            <span className="block text-xs text-[#62705e]">
              A summary of your profile views.
            </span>
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <DarkButton type="submit" variant="primary" disabled={notificationsPending}>
            {notificationsPending ? "Saving…" : "Save preferences"}
          </DarkButton>
          {notificationsState.message ? (
            <span
              className={`text-xs ${
                notificationsState.ok ? "text-[#216b2b]" : "text-[#af3030]"
              }`}
            >
              {notificationsState.message}
            </span>
          ) : null}
        </div>
      </form>

      <section className="space-y-3 rounded-2xl border border-[#dce5d1] bg-[#fffef6] p-5">
        <h2 className="text-sm font-medium text-[#141710]">Session</h2>
        <div className="flex flex-wrap items-center gap-3">
          <SignOutButton redirectUrl="/">
            <DarkButton type="button">Sign out</DarkButton>
          </SignOutButton>
          <span className="text-xs text-[#52604e]">
            You will be returned to the home page.
          </span>
        </div>
      </section>

      <form
        action={deleteAction}
        className="space-y-3 rounded-2xl border border-red-400/20 bg-red-400/[0.04] p-5"
      >
        <div>
          <h2 className="text-sm font-medium text-[#8b2222]">Delete account</h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#9d3434]">
            Permanently deletes your profile, editor content, uploaded images,
            analytics, reports, integrations, domains and reserved mappings,
            then removes the sign-in account. This cannot be undone.
          </p>
        </div>
        <label className="block text-xs text-[#9d3434]">
          Type <span className="font-mono">delete my account</span> to confirm
          <DarkInput
            name="confirm"
            autoComplete="off"
            required
            className="mt-1 h-9 max-w-xs"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={deletePending}
            className="inline-flex h-9 items-center rounded-lg bg-red-400/20 px-3 text-xs font-medium text-[#8b2222] disabled:opacity-50"
          >
            {deletePending ? "Deleting…" : "Delete my account"}
          </button>
          {deleteState.message ? (
            <span className="max-w-md text-xs text-[#af3030]">
              {deleteState.message}
            </span>
          ) : null}
        </div>
      </form>
    </div>
  );
}
