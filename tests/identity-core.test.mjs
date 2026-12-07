import test from "node:test";
import assert from "node:assert/strict";

import {
  buildProfileSeed,
  deriveDisplayName,
  planUserUpdate,
} from "../src/lib/identity-core.ts";

const user = {
  firstName: "Luna",
  lastName: "Reyes",
  username: "luna",
  imageUrl: "https://img.clerk.com/luna.png",
};

test("display name prefers the full Clerk name", () => {
  assert.equal(deriveDisplayName(user), "Luna Reyes");
  assert.equal(deriveDisplayName({ username: "kai" }), "kai");
  assert.equal(deriveDisplayName({}), "New member");
});

test("profile seed carries the Clerk avatar", () => {
  assert.deepEqual(buildProfileSeed(user), {
    displayName: "Luna Reyes",
    avatarUrl: "https://img.clerk.com/luna.png",
  });
});

test("updates before onboarding mirror name and avatar", () => {
  const patch = planUserUpdate(
    {
      display_name: "New member",
      avatar_url: null,
      onboarding_completed_at: null,
    },
    user,
  );

  assert.deepEqual(patch, {
    displayName: "Luna Reyes",
    avatarUrl: "https://img.clerk.com/luna.png",
  });
});

test("a duplicate user.updated delivery changes nothing", () => {
  const applied = planUserUpdate(
    {
      display_name: "New member",
      avatar_url: null,
      onboarding_completed_at: null,
    },
    user,
  );

  const second = planUserUpdate(
    {
      display_name: applied.displayName ?? "New member",
      avatar_url: applied.avatarUrl ?? null,
      onboarding_completed_at: null,
    },
    user,
  );

  assert.deepEqual(second, {});
});

test("completed profiles keep their own name and uploaded avatar", () => {
  const patch = planUserUpdate(
    {
      display_name: "Luna",
      avatar_url: "/avatars/pfp-2.png",
      onboarding_completed_at: "2026-12-01T10:00:00.000Z",
    },
    { ...user, firstName: "Renamed", lastName: "Person" },
  );

  assert.deepEqual(patch, {});
});

test("a missing Clerk avatar never clears the stored one", () => {
  const patch = planUserUpdate(
    {
      display_name: "Luna Reyes",
      avatar_url: "/avatars/pfp-2.png",
      onboarding_completed_at: null,
    },
    { ...user, imageUrl: "" },
  );

  assert.deepEqual(patch, {});
});
