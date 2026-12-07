import { Guard } from "@/components/platform/shell";
import { ProductsModule } from "@/components/platform/modules/products";

export default function Page() {
  return (
    <Guard module="products">
      <ProductsModule />
    </Guard>
  );
}
