import { Guard } from "@/components/platform/shell";
import { SuppliersModule } from "@/components/platform/modules/suppliers";

export default function Page() {
  return (
    <Guard module="suppliers">
      <SuppliersModule />
    </Guard>
  );
}
