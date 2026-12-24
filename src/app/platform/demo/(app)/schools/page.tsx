import { Guard } from "@/components/platform/shell";
import { SchoolsModule } from "@/components/platform/modules/schools";

export default function Page() {
  return (
    <Guard module="schools">
      <SchoolsModule />
    </Guard>
  );
}
