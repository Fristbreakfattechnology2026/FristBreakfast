import { Guard } from "@/components/platform/shell";
import { EnquiriesModule } from "@/components/platform/modules/admin";

export default function Page() {
  return (
    <Guard module="enquiries">
      <EnquiriesModule />
    </Guard>
  );
}
