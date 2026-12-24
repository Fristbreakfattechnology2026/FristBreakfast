import { Guard } from "@/components/platform/shell";
import { DashboardModule } from "@/components/platform/modules/dashboard";

export default function Page() {
  return (
    <Guard module="dashboard">
      <DashboardModule />
    </Guard>
  );
}
