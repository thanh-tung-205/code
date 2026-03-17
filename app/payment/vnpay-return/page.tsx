import { Suspense } from "react";
import PaymentReturnClient from "../../components/PaymentReturnClient";

// Ngăn prerender tĩnh, đảm bảo trang động
export const dynamic = "force-dynamic";
// Hoặc: export const revalidate = 0;

export default function VNPayReturnPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", marginTop: 50 }}>
      Đang xử lý kết quả thanh toán...
    </div>}>
      <PaymentReturnClient />
    </Suspense>
  );
}
