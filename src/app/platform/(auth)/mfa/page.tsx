import type { Metadata } from "next";
import { MfaForm } from "@/components/platform/live/auth-forms";

export const metadata: Metadata = { title: "Two step verification" };

export default function Page() {
  return <MfaForm />;
}
