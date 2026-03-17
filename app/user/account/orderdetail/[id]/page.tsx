/* eslint-disable @next/next/no-img-element */
'use client';

import ReviewModal from "@/user/components/order-detail-modal/ReviewModal";
import React, { use, useEffect, useState } from "react";
import { Package, User, Phone, MapPin, CreditCard, DollarSign, Truck, Wallet, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

interface UploadingImage {
  file: File;
  previewUrl: string;
  progress: number;
  url?: string;
  error?: string;
}

interface Comment {
  _id: string;
  content: string;
  rating: number;
}

const OrderDetailPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params); 

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [commentData, setCommentData] = useState<any[]>([]);
  const [activeReviewVariant, setActiveReviewVariant] = useState<string | null>(null);


  const router = useRouter();

  const formatPhone = (phone: string) => phone?.replace(/^\+84/, '0') || '';

  // Fetch order
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/order/${id}`);
        const data = await res.json();
        setOrder(data);
        console.log(" Đơn hàng nhận được:", data);
      } catch (err) {
        console.error('Lỗi khi lấy chi tiết đơn hàng:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  // Fetch comments khi order đã có
useEffect(() => {
  const fetchComments = async () => {
    if (!order) return;

    try {
      const commentRes = await fetch(
        `/api/comment?orderId=${order._id}&userId=${order.id_user}`
      );
      const comments = await commentRes.json();
      console.log("📦 Bình luận nhận được:", comments);
      setCommentData(Array.isArray(comments) ? comments : []);
    } catch (err) {
      console.error('❌ Lỗi khi lấy comment:', err);
    }
  };

  fetchComments();
}, [order]);

const getVariantFullName = (variantId: string): string => {
  const variant = order?.products?.find(
    (p: any) => p.id_product_variant?._id === variantId  // 👈 tạm thời dùng any
  )?.id_product_variant;

  if (!variant) return "N/A";
  const productName = variant.id_product?.name || "";
  const variantName = variant.name || "";
  return `${productName} - ${variantName}`;
};


  if (loading) return <div className="p-6">Đang tải...</div>;
  if (!order) return <div className="p-6 text-red-600">Không tìm thấy đơn hàng.</div>;

  const handleCancelOrder = async (orderId: string) => {
    const confirm = await Swal.fire({
      title: "Xác nhận hủy đơn?",
      text: "Bạn có chắc muốn hủy đơn hàng này không?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#960130",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Hủy đơn",
      cancelButtonText: "Quay lại",
    });
  
    if (!confirm.isConfirmed) return;
  
    try {
      const res = await fetch(`/api/order/${orderId}/cancel`, { method: "PUT" });
      const result = await res.json();
  
      if (result.success) {
        await Swal.fire({
          icon: "success",
          title: "Thành công",
          text: "Đơn hàng đã được hủy.",
          confirmButtonColor: "#960130",
        });
        setOrder((prev: any) =>
          prev && prev._id === orderId ? { ...prev, status: "cancelled" } : prev
        );
      } else {
        toast.error(result.message || "❌ Hủy đơn hàng thất bại.");
      }
    } catch (err) {
      console.error("❌ Lỗi khi hủy đơn hàng:", err);
      toast.error("Đã có lỗi xảy ra khi hủy đơn hàng.");
    }
  };
  
  
  async function handleRefundOrder(orderId: string, txnRef: string, txnDate: string, amount: number) {
    const confirm = await Swal.fire({
      title: "Xác nhận hoàn tiền?",
      text: "Bạn có chắc muốn hoàn tiền cho đơn hàng này?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#960130",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Hoàn tiền",
      cancelButtonText: "Quay lại",
    });
  
    if (!confirm.isConfirmed) return;
  
    try {
      const res = await fetch("/api/payment/vnpay-refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, txnRef, txnDate, amount }),
      });
  
      const data = await res.json();
  
      if (data.success) {
        await Swal.fire({
          icon: "success",
          title: "Thành công",
          text: "Hoàn tiền thành công!",
          confirmButtonColor: "#960130",
        });
        window.location.reload();
      } else {
        toast.error(data.message || "❌ Hoàn tiền thất bại.");
      }
    } catch (err) {
      console.error("❌ Lỗi khi hoàn tiền:", err);
      toast.error("Không thể kết nối tới server!");
    }
  }
  
  
  
  return (
    <div className="container mx-auto p-2">
      <div className="flex items-center justify-between mb-6">
      {/* Nút quay lại sát lề trái */}
      <button
        onClick={() => router.push("/user/account/orderhistory")}
        className="p-2 rounded-full hover:bg-gray-100 transition"
      >
        <ArrowLeft className="w-5 h-5 text-gray-600" />
      </button>

      {/* Tiêu đề ở giữa */}
      <h2 className="text-2xl font-bold text-[#960130]">
        Chi tiết đơn hàng
      </h2>

      {/* Chèn 1 div rỗng để cân đối bên phải */}
      <div className="w-9" />
    </div>

{/* Thông tin đơn hàng */}
<div className="bg-white rounded-lg shadow-md p-5 mb-6">
  {/* Header */}
<div className="flex justify-between items-center mb-4 border-b pb-2">
  <div className="flex items-center gap-3">
  

    <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
      <Package className="w-5 h-5 text-[#960130]" />
      Thông tin đơn hàng
    </h3>
  </div>

  {/* Badge trạng thái
  <span
    className={`px-3 py-1 text-sm rounded-full font-medium ${
      order.status === "pending"
        ? "bg-yellow-100 text-yellow-700"
        : order.status === "delivered"
        ? "bg-green-100 text-green-700"
        : order.status === "cancelled"
        ? "bg-red-100 text-red-700"
        : "bg-gray-100 text-gray-700"
    }`}
  >
    {order.status === "pending"
      ? "Chờ xác nhận"
      : order.status === "delivered"
      ? "Đã giao thành công"
      : order.status === "cancelled"
      ? "Đã hủy"
      : "Đang xử lý"}
  </span> */}
</div>


  {/* Content chia 2 cột */}
  <div className="grid md:grid-cols-2 gap-6">
    {/* Bên trái - giao hàng */}
    <div>
      <div className="space-y-3 text-sm">
        <div className="flex items-start gap-2">
          <User className="w-4 h-4 text-gray-500 mt-0.5" />
          <span className="font-medium text-gray-800">{order.customerName}</span>
        </div>
        <div className="flex items-start gap-2">
          <Phone className="w-4 h-4 text-gray-500 mt-0.5" />
          <span className="text-gray-800">{formatPhone(order.phone)}</span>
        </div>
        <div className="flex items-start gap-2">
          <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
          <span className="text-gray-800">{order.address}</span>
        </div>
      </div>
    </div>

    {/* Bên phải - thanh toán */}
    <div>
  <div className="space-y-3 text-sm">
    {/* Phương thức thanh toán */}
    <div className="flex items-start gap-2">
      <Wallet className="w-4 h-4 text-gray-500 mt-0.5" />
      <span className="text-gray-800">{order.paymentMethod}</span>
    </div>

    {/* Tổng tiền */}
    <div className="flex items-start gap-2">
      <DollarSign className="w-4 h-4 text-[#960130] mt-0.5" />
      <span className="font-semibold text-[#960130]">
        {order.total?.toLocaleString()} VND
      </span>
    </div>
  </div>
</div>

  </div>
</div>

  {/* Sản phẩm */}
<table className="w-full rounded-lg overflow-hidden border">
  <thead className="bg-gray-50 text-gray-700 text-sm">
    <tr>
      <th className="px-4 py-2 text-left">Sản phẩm</th>
      <th className="px-4 py-2 text-center">Số lượng</th>
      <th className="px-4 py-2 text-right">Tổng</th>
      <th className="px-4 py-2 text-center">Hành động</th>
    </tr>
  </thead>

  <tbody className="bg-white text-sm">
    {order.products?.map((item: any, index: number) => {
      const variant = item.id_product_variant;
      const product = variant?.id_product;
      const variantId = variant?._id;

      const isReviewed = commentData.some(
        (c) => c.productId?._id === product?._id && c.variantId === variantId
      );

      return (
        <tr key={index} className="border-b last:border-b-0">
    <td className="px-4 py-3">
  <div className="flex items-center gap-3">
    <img
      src={product?.images?.[0] || "/placeholder.png"}
      alt={product?.name || "Sản phẩm"}
      className="w-14 h-14 object-cover rounded-md"
    />

    <div className="flex flex-col">
      <p className="font-medium text-gray-800 hover:underline cursor-pointer 
                     text-sm leading-snug break-words max-w-[220px]">
        {product?.name}
      </p>
      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1">
        {variant?.color && (
          <div className="flex items-center gap-1">
            <span>Màu:</span>
            <span
              className="w-4 h-4 rounded-full border"
              style={{ backgroundColor: item?.hex || "#ccc" }}
            />
          </div>
        )}
        {variant?.size && <span>Size: {variant.size}</span>}
      </div>
    </div>
  </div>
</td>


          {/* Cột số lượng */}
          <td className="px-4 py-3 text-center">{item.quantity}</td>

          {/* Cột tổng */}
          <td className="px-4 py-3 text-right font-medium text-gray-800">
            {(item.price * item.quantity).toLocaleString()} VND
          </td>

   {/* Cột hành động */}
<td className="px-4 py-3 text-center space-x-2">
  {order.status === "delivered" && (
    isReviewed ? (
      <button
        onClick={() => setActiveReviewVariant(variantId)}
        className="px-3 py-1.5 bg-[#960130] text-white rounded-md hover:bg-[#B3123D] transition text-sm font-medium"
      >
        Cập nhật đánh giá
      </button>
    ) : (
      <button
        onClick={() => setActiveReviewVariant(variantId)}
        className="px-3 py-1.5 bg-[#960130] text-white rounded-md hover:bg-[#B3123D] transition text-sm font-medium"
      >
        Đánh giá
      </button>
    )
  )}

  {order.status === "pending" && order.paymentMethod === "COD" && (
    <button
      onClick={() => handleCancelOrder(order._id)}
      className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition text-sm"
    >
      Hủy đơn
    </button>
  )}

  {order.status === "pending" && order.paymentMethod === "VNPAY" && order.payment_status === "paid" && (
    <button
      onClick={() =>
        handleRefundOrder(
          order._id,
          order.vnp_TxnRef ?? "",
          order.vnp_CreateDate ?? "",
          order.total
        )
      }
      className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition text-sm"
    >
      Hoàn tiền
    </button>
  )}
</td>

        </tr>
      );
    })}

    {/* 👉 Thêm 1 row riêng để show nút Hủy / Hoàn tiền (1 lần duy nhất) */}
    <tr>
      <td colSpan={4} className="px-4 py-3 text-center">
        <div className="flex flex-wrap gap-3 justify-center">
          {order.status === "pending" && (
            <>
              {order.paymentMethod === "COD" && (
                <button
                  onClick={() => handleCancelOrder(order._id)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition text-sm"
                >
                  Hủy đơn
                </button>
              )}

              {order.paymentMethod === "VNPAY" && order.payment_status === "paid" && (
                <button
                  onClick={() =>
                    handleRefundOrder(
                      order._id,
                      order.vnp_TxnRef ?? "",
                      order.vnp_CreateDate ?? "",
                      order.total
                    )
                  }
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition text-sm"
                >
                  Hoàn tiền
                </button>
              )}
            </>
          )}
        </div>
      </td>
    </tr>
  </tbody>
</table>



{activeReviewVariant && (
  <ReviewModal
    variantId={activeReviewVariant}
    variantName={getVariantFullName(activeReviewVariant)}
    orderId={order._id}
    userId={order.id_user}
      productId={
        order.products.find((p: any) => p.id_product_variant?._id === activeReviewVariant)
          ?.id_product_variant?.id_product?._id || ""
      }
    comments={commentData}
    onClose={() => setActiveReviewVariant(null)}
    onCommentsUpdate={(newComments) => setCommentData(newComments)} // 🔥 để cập nhật state từ modal
  />
)}




    </div>
  );
};

export default OrderDetailPage;
