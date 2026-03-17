'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from "lucide-react";
import Swal from 'sweetalert2';

interface Order {
  _id: string;
  displayId: string;
  total: number;
  createdAt: string;
  status: string;
  shipping_type: string;
  payment_status: string;
  paymentMethod?: "COD" | "VNPAY"; 
  vnp_TxnRef?: string;
  vnp_CreateDate?: string;
}

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-orange-100 text-orange-700",
  shipping: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-600",
  failed: "bg-red-200 text-red-800",
  return_requested: "bg-pink-100 text-pink-700",
  returned: "bg-gray-200 text-gray-700",
  refunded: "bg-purple-100 text-purple-700",
};

const statusLabels: Record<string, string> = {
  pending: "Chờ xử lý",
  confirmed: "Đã xác nhận",
  processing: "Đang xử lý",
  shipping: "Đang giao hàng",
  delivered: "Đã giao",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
  failed: "Thất bại",
  return_requested: "Yêu cầu trả hàng",
  returned: "Đã trả hàng",
  refunded: "Đã hoàn tiền",
};

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 5;

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const parsed = JSON.parse(stored);
      setUserId(parsed.id || parsed._id || null);
    }
  }, []);

  useEffect(() => {
    if (!userId) return;

    const fetchOrders = async () => {
      try {
        const res = await fetch(`/api/order/user/${userId}`);
        const result = await res.json();
        if (result.success) {
          setOrders(result.orders);
        }
      } catch (err) {
        console.error('Lỗi khi lấy danh sách đơn hàng:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userId]);

  const handleCancelOrder = async (orderId: string) => {
    // Xác nhận hủy
    const result = await Swal.fire({
      title: "Xác nhận hủy đơn?",
      text: "Bạn có chắc muốn hủy đơn hàng này?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Hủy đơn",
      cancelButtonText: "Hủy",
    });
  
    if (!result.isConfirmed) return; // bấm Hủy -> thoát
  
    try {
      const res = await fetch(`/api/order/${orderId}/cancel`, { method: "PUT" });
      const resultData = await res.json();
  
      if (resultData.success) {
        Swal.fire("Đã hủy đơn hàng", "", "success");
  
        setOrders((prev) =>
          prev.map((order) =>
            order._id === orderId ? { ...order, status: "cancelled" } : order
          )
        );
      } else {
        Swal.fire("Hủy đơn thất bại", resultData.message || "", "error");
      }
    } catch (err) {
      console.error("Lỗi khi hủy đơn hàng:", err);
      Swal.fire("Lỗi", "Đã có lỗi xảy ra.", "error");
    }
  };

  async function handleRefundOrder(orderId: string, txnRef: string, txnDate: string, amount: number) {
    const result = await Swal.fire({
      title: 'Xác nhận hoàn tiền?',
      text: 'Bạn có chắc muốn hoàn tiền đơn hàng này không?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Hoàn tiền',
      cancelButtonText: 'Hủy',
    });
  
    if (!result.isConfirmed) return; // nếu bấm Hủy thì thoát
  
    try {
      const res = await fetch("/api/payment/vnpay-refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, txnRef, txnDate, amount }),
      });
  
      const data = await res.json();
  
      if (data.success) {
        Swal.fire('Hoàn tiền thành công!', '', 'success');
        window.location.reload();
      } else {
        Swal.fire('Hoàn tiền thất bại', data.message || 'Lỗi server', 'error');
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Lỗi', 'Có lỗi xảy ra khi gọi API hoàn tiền', 'error');
    }
  }

  // tính toán dữ liệu phân trang
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = orders.slice(indexOfFirstOrder, indexOfLastOrder);

  const totalPages = Math.ceil(orders.length / ordersPerPage);

  return (
    <div className="bg-white rounded-lg p-4">
      <h2 className="text-xl font-semibold mb-6">Đơn hàng của tôi</h2>
  
      {loading ? (
        <p className="text-gray-500">Đang tải đơn hàng...</p>
      ) : orders.length === 0 ? (
        <p className="text-gray-500">Chưa có đơn hàng nào.</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto border border-gray-200 text-sm">
              <thead className="bg-gray-100 text-gray-700 text-sm">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Mã đơn</th>
                  <th className="px-4 py-3 text-left font-medium">Ngày đặt</th>
                  <th className="px-4 py-3 text-left font-medium">Tổng tiền</th>
                  <th className="px-4 py-3 text-left font-medium">Trạng thái</th>
                  <th className="px-4 py-3 text-left font-medium">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {currentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t border-gray-200 hover:bg-gray-50 text-gray-700"
                  >
                    <td className="px-4 py-3 font-medium">{order.displayId}</td>
                    <td className="px-4 py-3">
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {order.total.toLocaleString()} VNĐ
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          STATUS_STYLE[order.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {statusLabels[order.status] || order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 flex-wrap">
                        {order.status === "pending" && (
                          <>
                            {order.paymentMethod === "COD" && (
                              <button
                                onClick={() => handleCancelOrder(order._id)}
                                className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 rounded hover:bg-gray-100 transition"
                              >
                                Hủy
                              </button>
                            )}
  
                            {order.paymentMethod === "VNPAY" &&
                              order.payment_status === "paid" && (
                                <button
                                  onClick={() =>
                                    handleRefundOrder(
                                      order._id,
                                      order.vnp_TxnRef ?? "",
                                      order.vnp_CreateDate ?? "",
                                      order.total
                                    )
                                  }
                                  className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 rounded hover:bg-gray-100 transition"
                                >
                                  Hoàn tiền
                                </button>
                              )}
                          </>
                        )}
  
                        <a
                          href={`/user/account/orderdetail/${order._id}`}
                          className="px-3 py-1.5 text-sm bg-[#960130] text-white rounded hover:bg-[#B3123D] transition"
                        >
                          Xem chi tiết
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
  
      {/* phân trang */}
<div className="flex justify-center mt-6 gap-2 flex-wrap">
  {/* Nút Trước */}
  <button
    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
    disabled={currentPage === 1}
    className="flex items-center gap-1 px-3 py-1.5 rounded text-sm transition-all bg-gray-300 text-gray-700 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <ChevronLeft className="w-4 h-4" />
  </button>

  {/* Các nút số trang */}
  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
    <button
      key={page}
      onClick={() => setCurrentPage(page)}
      className={`px-3 py-1.5 rounded text-sm transition-all ${
        currentPage === page
          ? "bg-[#960130] text-white"
          : "bg-white text-[#960130] border border-[#960130] hover:bg-[#B3123D] hover:text-white"
      }`}
    >
      {page}
    </button>
  ))}

  {/* Nút Sau */}
  <button
    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
    disabled={currentPage === totalPages}
    className="flex items-center gap-1 px-3 py-1.5 rounded text-sm transition-all bg-gray-300 text-gray-700 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <ChevronRight className="w-4 h-4" />
  </button>
</div>
        </>
      )}
    </div>
  );
  
};

export default OrderHistoryPage;
