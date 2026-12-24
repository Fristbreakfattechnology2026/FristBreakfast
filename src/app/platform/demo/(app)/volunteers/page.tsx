import { Guard } from "@/components/platform/shell";
import { VolunteersModule } from "@/components/platform/modules/volunteers";

export default function Page() {
  return (
    <Guard module="volunteers">
      <VolunteersModule />
    </Guard>
  );
}
