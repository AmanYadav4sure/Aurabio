import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Create profile",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CreateProfilePage() {
  redirect("/sign-up");
}
