import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/platform/live/auth-forms";

export const metadata: Metadata = { title: "Team login" };

export default function Page() {
  return <Suspense><LoginForm /></Suspense>;
}
