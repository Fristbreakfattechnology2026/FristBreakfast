import { Guard } from "@/components/platform/shell";
import { RequestsModule } from "@/components/platform/modules/requests";

export default function Page() {
  return (
    <Guard module="requests">
      <RequestsModule />
    </Guard>
  );
}
