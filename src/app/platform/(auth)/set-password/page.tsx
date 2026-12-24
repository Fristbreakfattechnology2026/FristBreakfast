import type { Metadata } from "next";
import { SetPasswordForm } from "@/components/platform/live/auth-forms";

export const metadata: Metadata = { title: "Set your password" };

export default function Page() {
  return <SetPasswordForm />;
}
