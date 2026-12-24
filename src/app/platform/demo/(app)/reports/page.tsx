import { Guard } from "@/components/platform/shell";
import { ReportsModule } from "@/components/platform/modules/reports";

export default function Page() {
  return (
    <Guard module="reports">
      <ReportsModule />
    </Guard>
  );
}
