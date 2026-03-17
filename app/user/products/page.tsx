import { Suspense } from "react";
import ProductsPageContent from "./ProductsPageContent";

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-6">Đang tải sản phẩm...</div>}>
      <ProductsPageContent />
    </Suspense>
  );
}
