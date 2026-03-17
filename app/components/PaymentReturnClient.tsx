"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useCartStore } from '@/store/cartStore';
import Header from "./header/Header";
import Footer from "../components/footer/footer";
import Link from "next/link";
import Swal from "sweetalert2";

export default function PaymentReturnClient() {
  const params = useSearchParams();
  const router = useRouter();
  const clearCart = useCartStore((state) => state.clearCart);

  const [order, setOrder] = useState<any>(null);
  const [showedSwal, setShowedSwal] = useState(false);

  useEffect(() => {
    const status = params.get("status");
    const orderId = params.get("orderId");

    if (!status) return;

    if (status === "success" && !showedSwal) {
      setShowedSwal(true);

      Swal.fire({
        icon: 'success',
        title: 'Thành công',
        text: 'Thanh toán thành công!',
        timer: 2000,
        showConfirmButton: false,
      });

      clearCart();

      if (orderId) {
        fetch(`/api/order/${orderId}`)
          .then((res) => res.json())
          .then((data) => setOrder(data))
          .catch((err) => {
            console.error("Lỗi fetch order:", err);
            Swal.fire({
              icon: 'error',
              title: 'Lỗi',
              text: 'Không thể lấy thông tin đơn hàng.',
            });
          });
      }
    } else if (status === "fail") {
      Swal.fire({
        icon: 'error',
        title: 'Thanh toán thất bại',
        text: 'Thanh toán thất bại hoặc đã bị hủy.',
      });
    } else if (status === "invalid") {
      Swal.fire({
        icon: 'error',
        title: 'Chữ ký không hợp lệ',
        text: 'Chữ ký thanh toán không hợp lệ!',
      });
    }
  }, [params, showedSwal, clearCart]);

  if (!params.get("status")) return null;

  return (
    <>
      <Header />
      <div className="max-w-3xl mx-auto p-6 mt-10 bg-white shadow-lg rounded-xl">
        {params.get("status") === "success" && order ? (
          <>
            {/* Tiêu đề */}
            <h2 className="text-2xl font-bold mb-4 text-center" style={{ color: "#960130" }}>
              Hóa đơn thanh toán
            </h2>

            {/* Thông tin đơn hàng */}
            <div className="mb-6 border-b pb-4">
              <p className="text-gray-700">
                <span className="font-medium">Mã đơn:</span> {order.id}
              </p>
              <p className="text-gray-700">
                <span className="font-medium">Người nhận:</span> {order.customerName}
              </p>
              <p className="text-gray-700">
                <span className="font-medium">SĐT:</span> {order.phone}
              </p>
              <p className="text-gray-700">
                <span className="font-medium">Địa chỉ:</span> {order.address}
              </p>
            </div>

            {/* Bảng sản phẩm */}
<div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 border">Sản phẩm</th>
                    <th className="px-4 py-2 border">Màu</th>
                    <th className="px-4 py-2 border">Size</th>
                    <th className="px-4 py-2 border">SL</th>
                    <th className="px-4 py-2 border">Giá</th>
                    <th className="px-4 py-2 border">Tổng</th>
                  </tr>
                </thead>
                <tbody>
                  {order.products?.map((item: any, idx: number) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-2 border">
                        {item.id_product_variant?.id_product?.name}
                      </td>
                      <td className="px-4 py-2 border">{item.id_product_variant?.color}</td>
                      <td className="px-4 py-2 border">{item.id_product_variant?.size}</td>
                      <td className="px-4 py-2 border">{item.quantity}</td>
                      <td className="px-4 py-2 border">
                        {item.price.toLocaleString()} đ
                      </td>
                      <td className="px-4 py-2 border">
                        {(item.price * item.quantity).toLocaleString()} đ
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tổng cộng */}
            <div className="mt-6 text-right">
              <p className="text-gray-700">
                Phí ship: {Number(order.shipping_fee || 0).toLocaleString()} đ
              </p>
              {order.discount > 0 && (
                <p className="text-gray-700">
                  Giảm giá: -{Number(order.discount).toLocaleString()} đ
                </p>
              )}
              <p className="text-lg font-bold" style={{ color: "#960130" }}>
                Tổng cộng: {Number(order.total || 0).toLocaleString()} đ
              </p>
            </div>

            <div className="mt-8 flex justify-center gap-4">
              <Link
                href="/user/account/orderhistory"
                className="px-6 py-2 rounded-full text-white font-medium"
                style={{ backgroundColor: "#960130" }}
              >
                Lịch sử đơn hàng
              </Link>

              <Link
                href="/"
                className="px-6 py-2 rounded-full border border-[#960130] text-[#960130] font-medium hover:bg-[#960130] hover:text-white transition-colors duration-300"
              >
                Quay về trang chủ
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center text-gray-600">
            Đang xử lý kết quả thanh toán...
</div>
        )}
      </div>
      <Footer />
    </>
  );
}