import { Guard } from "@/components/platform/shell";
import { DeliveriesModule } from "@/components/platform/modules/deliveries";

export default function Page() {
  return (
    <Guard module="deliveries">
      <DeliveriesModule />
    </Guard>
  );
}
