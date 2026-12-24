import { Guard } from "@/components/platform/shell";
import { PackingModule } from "@/components/platform/modules/packing";

export default function Page() {
  return (
    <Guard module="packing">
      <PackingModule />
    </Guard>
  );
}
