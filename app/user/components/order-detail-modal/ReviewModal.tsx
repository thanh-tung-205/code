"use client";

import React, { useState, useEffect } from "react";
import { Trash2, X } from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import ImageUploader from "../../../admin/components/shared/image-uploader";

interface Comment {
  _id: string;
  content: string;
  rating: number;
  images?: string[];
  variantId?: string;
  productId?: { _id: string; name: string };
}

// helper: File -> base64
function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

export default function ReviewModal({
  variantId,
  variantName,
  orderId,
  userId,
  productId,
  comments,
  onClose,
  onCommentsUpdate,
}: {
  variantId: string;
  variantName: string;
  orderId: string;
  userId: string;
  productId: string;
  comments: Comment[];
  onClose: () => void;
  onCommentsUpdate: (newComments: Comment[]) => void;
}) {
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewContent, setReviewContent] = useState("");
  const [editingComment, setEditingComment] = useState<Comment | null>(null);
  const [reviewImages, setReviewImages] = useState<{ url: string }[]>([]);

  // Load comment cũ theo variantId
  useEffect(() => {
    const existing = comments.find((c) => c.variantId === variantId);
    if (existing) setEditingComment(existing);
  }, [comments, variantId]);

  useEffect(() => {
    if (editingComment) {
      setReviewRating(editingComment.rating || 0);
      setReviewContent(editingComment.content || "");
      setReviewImages(
        editingComment.images?.map((img) => ({ url: img })) || []
      );
    } else {
      setReviewRating(0);
      setReviewContent("");
      setReviewImages([]);
    }
  }, [editingComment]);

  // Submit hoặc update comment
  const handleSubmit = async () => {
    if (reviewRating === 0 || !reviewContent) {
      toast.warn("⚠️ Vui lòng nhập nội dung và chọn số sao.");
      return;
    }

    try {
      const payload = {
        variantId,
        content: reviewContent,
        rating: reviewRating,
        orderId,
        productId,
        userId,
        images: reviewImages.map((img) => img.url),
      };

      let res;
      if (editingComment) {
        res = await fetch(`/api/comment/${editingComment._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/comment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error("Lỗi khi gửi đánh giá");

      // reload comment chỉ của biến thể này
      const commentRes = await fetch(
        `/api/comment?orderId=${orderId}&userId=${userId}&variantId=${variantId}`
      );
      const updatedComments = await commentRes.json();
      onCommentsUpdate(Array.isArray(updatedComments) ? updatedComments : []);

      toast.success(
        editingComment ? "✅ Cập nhật thành công!" : "🎉 Gửi đánh giá thành công!"
      );
      setEditingComment(null);
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("❌ Có lỗi xảy ra khi gửi đánh giá.");
    }
  };

  // Xóa comment
  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: "Xác nhận xóa?",
      text: "Bạn có chắc muốn xóa đánh giá này?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
    });
    if (!result.isConfirmed) return;

    try {
      const res = await fetch(`/api/comment/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Xóa thất bại");

      // reload comment của biến thể này
      const commentRes = await fetch(
        `/api/comment?orderId=${orderId}&userId=${userId}&variantId=${variantId}`
      );
      const updatedComments = await commentRes.json();
      onCommentsUpdate(Array.isArray(updatedComments) ? updatedComments : []);

      toast.success("Xóa thành công!");
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi xảy ra khi xóa.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-lg p-8 relative animate-fadeIn">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-700"
        >
          <X size={22} />
        </button>

        <div className="flex flex-col items-center mb-6">
          <h3 className="text-2xl font-bold text-[#960130]">
            {editingComment ? "Chỉnh sửa đánh giá" : "Đánh giá sản phẩm"}
          </h3>
          <div className="w-20 h-1 bg-[#960130] rounded-full mt-2"></div>
        </div>

        {/* Sản phẩm */}
        <div className="mb-6 p-3 bg-gray-50 rounded-md border text-base">
          <span className="text-gray-600">Sản phẩm: </span>
          <span className="font-semibold text-gray-900">{variantName}</span>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-5">
          <p className="text-base font-medium text-gray-700">
            Đánh giá sản phẩm:
          </p>
          <div className="flex items-center space-x-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`cursor-pointer text-3xl ${
                  star <= reviewRating
                    ? "text-yellow-400"
                    : "text-gray-300 hover:text-yellow-300"
                }`}
                onClick={() => setReviewRating(star)}
              >
                ★
              </span>
            ))}
          </div>
        </div>

        {/* Nội dung */}
        <textarea
          className="w-full border border-gray-300 rounded-md p-4 mb-5 focus:outline-none focus:ring-1 focus:ring-[#960130] resize-none text-base"
          placeholder="Viết nhận xét của bạn..."
          value={reviewContent}
          onChange={(e) => setReviewContent(e.target.value)}
          rows={5}
        />

        {/* Upload ảnh */}
        <ImageUploader
          onFiles={async (files) => {
            for (const file of files) {
              const base64 = await toBase64(file);
              setReviewImages((prev) => [...prev, { url: base64 }]);
            }
          }}
        />

        {/* Preview ảnh */}
        <div className="flex flex-wrap gap-4 mt-4">
          {reviewImages.map((img, index) => (
            <div
              key={index}
              className="relative w-24 h-24 rounded-md overflow-hidden border group"
            >
              <img
                src={img.url}
                alt={`review-${index}`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() =>
                  setReviewImages((prev) => prev.filter((_, i) => i !== index))
                }
                className="absolute top-1 right-1 bg-black/50 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Action */}
        <div className="flex flex-wrap gap-3 mt-6">
          <button
            onClick={handleSubmit}
            className="flex-1 bg-[#960130] text-white px-5 py-3 rounded-md hover:bg-[#7a001f] transition text-base"
          >
            {editingComment ? "Cập nhật" : "Gửi đánh giá"}
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-5 py-3 border border-gray-300 text-gray-600 rounded-md hover:bg-gray-50 transition text-base"
          >
            Hủy
          </button>

          {editingComment && (
            <button
              onClick={() => handleDelete(editingComment._id)}
              className="px-5 py-3 border border-red-500 text-red-500 rounded-md hover:bg-red-50 transition text-base flex items-center gap-2"
            >
              <Trash2 size={18} /> Xóa
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
