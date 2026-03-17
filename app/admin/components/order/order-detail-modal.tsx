"use client";
// admin/components/order/order-detail-modal.tsx
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import clsx from "clsx";
import dayjs from "dayjs";
import Swal from "sweetalert2";
import React from "react";
import { X } from "lucide-react";

import {
  ORDER_STATUS,
  ORDER_FLOW,
  SPECIAL_STATUSES,
  allowSpecialStatus,
  STATUS_NOTES,
  FINAL_STATUSES,
} from "./order";

import { allowPaymentStatus } from "@/lib/orderRules"; // ✅ dùng chung

import {
  PAYMENT_STATUS,
  PAYMENT_STATUS_NOTES,
  PAYMENT_STATUS_STYLE,
} from "./order";

interface ProductItem {
  name: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
}

interface OrderType {
  _id: string;
  id: string;
  customerName: string;
  address: string;
  createdAt: string;
  updatedAt?: string;
  products: ProductItem[];
  shippingFee: number;
  discount: number;
  total: number;
  status: string;
  paymentMethod: string;
  payment_status: string;
  note?: string;
  shippingPartner?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  order: OrderType | null;
  onUpdateStatus: (orderId: string, newStatus: string) => void;
}

export default function OrderDetailModal({ isOpen, onClose, order, onUpdateStatus }: Props) {
  const [currentStatus, setCurrentStatus] = useState(order?.status || "");
  const [paymentStatus, setPaymentStatus] = useState(order?.payment_status || "");
  const [lastUpdated, setLastUpdated] = useState(order?.updatedAt || "");
  const [lastUpdatedPayment, setLastUpdatedPayment] = useState(order?.updatedAt || "");

  useEffect(() => {
    if (order) {
      setCurrentStatus(order.status);
      setPaymentStatus(order.payment_status || "");
      setLastUpdated(order.updatedAt || "");
      setLastUpdatedPayment(order.updatedAt || "");
    }
  }, [order]);

  if (!isOpen || !order) return null;

  const isFinalStatus = FINAL_STATUSES.includes(currentStatus);

  const currentIndex = ORDER_FLOW.indexOf(currentStatus);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    if (newStatus === currentStatus) return;

    const confirm = await Swal.fire({
      title: "Xác nhận cập nhật trạng thái?",
      text: `Bạn có chắc muốn đổi sang "${ORDER_STATUS[newStatus]}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Xác nhận",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#960130",
      cancelButtonColor: "#ccc",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`/api/order/${order._id}`);
      if (!res.ok) throw new Error("Lỗi khi fetch đơn hàng");

      const latest = await res.json();
      if (latest.status !== currentStatus) {
        toast.error("Đơn hàng đã được xử lý bởi người khác. Vui lòng chọn đơn khác.");
        onClose();
        return;
      }

      setCurrentStatus(newStatus);
      onUpdateStatus(order._id, newStatus);
      setLastUpdated(new Date().toISOString());
      toast.success("Cập nhật trạng thái đơn hàng thành công!");
    } catch (err) {
      console.error(err);
      toast.error("Đã xảy ra lỗi khi kiểm tra trạng thái đơn hàng.");
    }
  };

  const handlePaymentChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    if (newStatus === paymentStatus) return;

    const confirm = await Swal.fire({
      title: "Xác nhận cập nhật trạng thái thanh toán?",
      text: `Bạn có chắc muốn đổi sang "${PAYMENT_STATUS[newStatus]}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Xác nhận",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#960130",
      cancelButtonColor: "#ccc",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`/api/order/${order._id}/payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_status: newStatus }),
      });

      if (!res.ok) throw new Error("Cập nhật thất bại");

      // setPaymentStatus(newStatus); // ✅ cập nhật FE ngay
      // setLastUpdated(new Date().toISOString());
      setPaymentStatus(newStatus); // ✅ cập nhật FE ngay
      setLastUpdatedPayment(new Date().toISOString()); // 🔥 đổi lại dòng này
      toast.success("Cập nhật trạng thái thanh toán thành công!");
    } catch (err) {
      toast.error("Có lỗi khi cập nhật trạng thái thanh toán");
      console.error(err);
    }
  };

  const getFinalStatusMessage = (status: string): string => {
    switch (status) {
      case "cancelled":
        return "Đơn hàng đã bị hủy. Không thể cập nhật trạng thái.";
      case "failed":
        return "Giao hàng thất bại. Không thể cập nhật trạng thái.";
      case "delivered":
        return "Đơn hàng đã giao thành công. Không thể cập nhật trạng thái.";
      case "returned":
        return "Đơn hàng đã được trả về shop. Không thể cập nhật trạng thái.";
      default:
        return "Trạng thái không cho phép cập nhật.";
    }
  };
  
  

  // const paymentMethod = order?.paymentMethod;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-3xl w-full sm:p-6 p-4 space-y-8 relative max-h-screen overflow-y-auto">
      <button
        className="absolute top-3 right-3 text-gray-500 hover:text-black p-1 rounded-md hover:bg-gray-200 transition"
        onClick={onClose}
        aria-label="Đóng"
      >
        <X className="w-5 h-5" />
      </button>

        <h2 className="text-2xl font-bold text-[#960130]">Chi tiết đơn hàng</h2>

          {/* Thông tin đơn hàng */}
          <div className="space-y-3 text-sm text-gray-700">
          <h3 className="text-lg font-semibold text-gray-800">Thông tin đơn hàng</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
            <p><strong>Mã đơn hàng:</strong> {order.id}</p>
            <p><strong>Khách hàng:</strong> {order.customerName}</p>
            <p><strong>Địa chỉ:</strong> {order.address}</p>
            <p><strong>Ngày đặt:</strong> {dayjs(order.createdAt).format("DD-MM-YYYY")}</p>
            <p><strong>Phương thức thanh toán:</strong> {order.paymentMethod}</p>
            <p><strong>Đơn vị vận chuyển:</strong> {order.shippingPartner ?? "GHTK"}</p>

         {/* Badge trạng thái đơn hàng + thanh toán */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 col-span-1 sm:col-span-2">
              {/* Trạng thái đơn hàng */}
              <p className="flex items-center gap-2">
                <strong>Trạng thái:</strong>
                <span
                  className={clsx(
                    "inline-block px-3 py-1 rounded-full text-xs font-medium",
                    {
                      pending: "bg-yellow-100 text-yellow-700",
                      confirmed: "bg-blue-100 text-blue-700",
                      processing: "bg-orange-100 text-orange-700",
                      shipping: "bg-indigo-100 text-indigo-700",
                      delivered: "bg-green-100 text-green-700",
                      cancelled: "bg-red-100 text-red-700",
                      failed: "bg-red-200 text-red-800",
                      return_requested: "bg-pink-100 text-pink-700",
                      returned: "bg-gray-200 text-gray-700",
                    }[currentStatus]
                  )}
                >
                  {ORDER_STATUS[currentStatus] ?? currentStatus}
                </span>
              </p>

              {/* Trạng thái thanh toán */}
              <p className="flex items-center gap-2">
                <strong>Thanh toán:</strong>
                <span
                  className={clsx(
                    "inline-block px-3 py-1 rounded-full text-xs font-medium",
                    PAYMENT_STATUS_STYLE[paymentStatus]
                  )}
                >
                  {PAYMENT_STATUS[paymentStatus] ?? paymentStatus}
                </span>
              </p>
            </div>


            {/* COD đã giao nhưng tiền bị giữ */}
            {order.status === "delivered" && order.paymentMethod === "COD" && order.shippingPartner === "GHTK" && (
              <div className="col-span-1 sm:col-span-2 text-sm text-gray-700 bg-yellow-50 p-3 rounded-md border border-yellow-200 mt-2">
                <p className="font-medium text-yellow-800">Tiền thu hộ đang tạm giữ</p>
                <p className="mt-1">
                  Đơn hàng đã được giao thành công và thanh toán qua <strong>COD</strong>. Tiền đang được giữ bởi <strong>Giao Hàng Tiết Kiệm</strong> và sẽ được chuyển khoản vào kỳ đối soát tiếp theo.
                </p>
              </div>
            )}



      {/* Dropdown cập nhật trạng thái */}
{/* Dropdown cập nhật trạng thái */}
<div className="col-span-1 sm:col-span-2">
  <label className="block text-sm font-semibold text-gray-800 mb-2">
    Cập nhật trạng thái đơn
  </label>

  {isFinalStatus ? (
    // 🔒 Khi ở trạng thái cuối → khoá
    <div className="text-sm text-gray-500 space-y-1">
      <p className="roboto">
        {getFinalStatusMessage(currentStatus)}
      </p>
      {lastUpdated && (
        <p className="roboto">
          <span className="font-medium text-gray-600">Cập nhật lần cuối:</span>{" "}
          {dayjs(lastUpdated).format("HH:mm DD-MM-YYYY")}
        </p>
      )}
    </div>
  ) : (
    // 🔄 Chưa phải cuối → cho phép chọn
    <div className="space-y-1">
      <select
        className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#960130] focus:border-transparent transition"
        value={currentStatus}
        onChange={handleChange}
      >
        {!ORDER_FLOW.includes(currentStatus) &&
          !SPECIAL_STATUSES.includes(currentStatus) && (
            <option value={currentStatus} disabled>
              {ORDER_STATUS[currentStatus] || currentStatus}
            </option>
          )}

        {ORDER_FLOW.map((status, index) => {
          const isCurrent = status === currentStatus;
          const isNext = index === currentIndex + 1;
          const isDisabled = !isNext && !isCurrent;
          return (
            <option key={status} value={status} disabled={isDisabled}>
              {ORDER_STATUS[status]}
            </option>
          );
        })}

        <optgroup label="Trạng thái đặc biệt">
          {SPECIAL_STATUSES.map((status) =>
            allowSpecialStatus(currentStatus, status) || status === currentStatus ? (
              <option key={status} value={status}>
                {ORDER_STATUS[status]}
              </option>
            ) : null
          )}
        </optgroup>
      </select>

      {STATUS_NOTES[currentStatus] && (
        <p className="text-xs text-gray-500 roboto">
          {STATUS_NOTES[currentStatus]}
        </p>
      )}
      {lastUpdated && (
        <p className="text-xs text-gray-500 roboto">
          <span className="font-medium text-gray-600">Cập nhật lần cuối:</span>{" "}
          {dayjs(lastUpdated).format("HH:mm DD-MM-YYYY")}
        </p>
      )}
    </div>
  )}
</div>


{/* Cập nhật trạng thái thanh toán */}
<div className="col-span-1 sm:col-span-2">
  <label className="block text-sm font-semibold text-gray-800 mb-2">
    Cập nhật trạng thái dòng tiền
  </label>

  <select
    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#960130] focus:border-transparent transition"
    value={paymentStatus}   // ✅ dùng state thay vì order.payment_status
    onChange={handlePaymentChange}
  >
    {Object.keys(PAYMENT_STATUS).map((status) => {
      const isCurrent = status === paymentStatus;
      const canChange = allowPaymentStatus(
        paymentStatus,      // ✅ so sánh dựa vào state
        status,
        order.paymentMethod
      );

      return (
        <option
          key={status}
          value={status}
          disabled={!isCurrent && !canChange}
        >
          {PAYMENT_STATUS[status]}
        </option>
      );
    })}
  </select>

  {/* Ghi chú trạng thái */}
  {PAYMENT_STATUS_NOTES[paymentStatus] && (
    <p className="text-xs text-gray-500 roboto mt-1">
      {PAYMENT_STATUS_NOTES[paymentStatus]}
    </p>
  )}
  {lastUpdatedPayment && (
    <p className="text-xs text-gray-500 roboto mt-1">
      <span className="font-medium text-gray-600">Cập nhật dòng tiền lần cuối:</span>{" "}
      {dayjs(lastUpdatedPayment).format("HH:mm DD-MM-YYYY")}
    </p>
  )}
</div>


            <p className="col-span-1 sm:col-span-2">
              <strong>Ghi chú:</strong> {order.note || "Không có ghi chú"}
            </p>
          </div>
        </div>

        {/* Chi tiết sản phẩm */}
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Chi tiết sản phẩm</h3>
          <div className="border rounded-md overflow-hidden">
            <div className="hidden sm:grid grid-cols-6 bg-gray-100 text-gray-800 font-semibold text-sm px-4 py-2">
              <div className="col-span-2">Tên sản phẩm</div>
              <div>Màu</div>
              <div>Size</div>
              <div>Số lượng</div>
              <div>Giá</div>
            </div>

            {order.products.map((p, idx) => (
              <React.Fragment key={idx}>
                <div className="hidden sm:grid grid-cols-6 px-4 py-2 text-sm text-gray-700 border-t">
                  <div className="col-span-2">{p.name}</div>
                  <div>{p.color}</div>
                  <div>{p.size}</div>
                  <div>{p.quantity}</div>
                  <div>{p.price.toLocaleString()}VNĐ</div>
                </div>
                <div className="sm:hidden px-4 py-3 border-t space-y-1 text-sm text-gray-700">
                  <div><strong>Tên:</strong> {p.name}</div>
                  <div><strong>Màu:</strong> {p.color}</div>
                  <div><strong>Size:</strong> {p.size}</div>
                  <div><strong>Số lượng:</strong> {p.quantity}</div>
                  <div><strong>Giá:</strong> {p.price.toLocaleString()}VNĐ</div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Tổng kết */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Tổng kết đơn hàng</h3>
          <div className="space-y-2 text-sm text-gray-700">
            <div className="flex justify-between">
              <span>Thành tiền (sản phẩm):</span>
              <span className="font-medium">
                {order.products.reduce((sum, p) => sum + p.price * p.quantity, 0).toLocaleString()}VNĐ
              </span>
            </div>
            <div className="flex justify-between">
              <span>Phí vận chuyển:</span>
              <span className="font-medium">{order.shippingFee.toLocaleString()}VNĐ</span>
            </div>
            <div className="flex justify-between">
              <span>Giảm giá (voucher):</span>
              <span className="font-medium text-red-600">- {order.discount.toLocaleString()}VNĐ</span>
            </div>
          </div>
          <div className="flex justify-between items-center border-t pt-3 mt-2 text-base font-semibold text-[#960130]">
            <span>Tổng tiền:</span>
            <span>{order.total.toLocaleString()}VNĐ</span>
          </div>
        </div>
      </div>
    </div>
  );
}
