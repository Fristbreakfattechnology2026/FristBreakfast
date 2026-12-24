import { Guard } from "@/components/platform/shell";
import { FinanceModule } from "@/components/platform/modules/finance";

export default function Page() {
  return (
    <Guard module="finance">
      <FinanceModule />
    </Guard>
  );
}
