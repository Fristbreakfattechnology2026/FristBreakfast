import { Guard } from "@/components/platform/shell";
import { SettingsModule } from "@/components/platform/modules/admin";

export default function Page() {
  return (
    <Guard module="settings">
      <SettingsModule />
    </Guard>
  );
}
