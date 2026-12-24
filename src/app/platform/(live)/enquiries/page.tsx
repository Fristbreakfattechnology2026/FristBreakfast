import { Suspense } from "react";
import { canAny, getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { LoadError, NoAccess, PageSkeleton } from "@/components/platform/live/server-bits";
import { EnquiriesLive } from "@/components/platform/live/enquiries";
import type { EnquiryRow } from "@/components/platform/live/types";

export const metadata = { title: "Enquiries" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Data />
    </Suspense>
  );
}

async function Data() {
  const viewer = (await getViewer())!;
  if (!canAny(viewer.roles, "enquiries")) return <NoAccess />;
  const supabase = await createClient();
  const { data, error } = await supabase.from("enquiries").select("id,type,name,email,phone,org,message,details,status,created_at").order("created_at", { ascending: false });
  if (error) return <LoadError what="enquiries" />;
  return <EnquiriesLive enquiries={data as EnquiryRow[]} />;
}
