"use client";
import { useState, useEffect } from "react";
import axios from "axios";

export default function PopUpAdminPage() {
  const [popup, setPopup] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);

  // ✅ Lấy dữ liệu popup hiện tại
  useEffect(() => {
    axios.get("/api/popup").then((res) => {
      setPopup(res.data);
      setTitle(res.data?.title || "");
      setDescription(res.data?.description || "");
      setImageUrl(res.data?.imageUrl || "");
      setIsActive(res.data?.isActive || false);
    });
  }, []);

  // ✅ Upload ảnh lên Cloudinary
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "aura_unsigned");

    try {
      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/dsuwxxq7f/image/upload",
        formData
      );
      setImageUrl(res.data.secure_url);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Lỗi upload ảnh");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Lưu popup
  const handleSave = async () => {
    try {
      setLoading(true);
      const res = await axios.put("/api/popup", {
        title,
        description,
        imageUrl,
        isActive,
      });
      alert("Cập nhật popup thành công!");
      setPopup(res.data);
    } catch (err) {
      console.error(err);
      alert("Lỗi khi cập nhật popup");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Huỷ (reset về dữ liệu ban đầu)
  const handleCancel = () => {
    if (!popup) return;
    setTitle(popup?.title || "");
    setDescription(popup?.description || "");
    setImageUrl(popup?.imageUrl || "");
    setIsActive(popup?.isActive || false);
  };

  return (
    <div className="min-h-screen py-6 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#960130] to-[#B3123D] bg-clip-text text-transparent">
            Quản lý PopUp
          </h1>
          <p className="text-gray-600">Tùy chỉnh popup hiển thị cho khách hàng</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Section */}
          <div className="lg:col-span-2 space-y-5">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Tiêu đề PopUp
              </label>
              <input
                type="text"
                className="w-full p-3 border rounded-lg focus:border-[#960130] focus:ring-1 focus:ring-[#960130]/50 text-sm"
                placeholder="Nhập tiêu đề hấp dẫn..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Mô tả chi tiết
              </label>
              <textarea
                className="w-full p-3 border rounded-lg focus:border-[#960130] focus:ring-1 focus:ring-[#960130]/50 resize-none text-sm"
                rows={3}
                placeholder="Mô tả nội dung popup..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Hình ảnh
              </label>
              <div className="relative">
                <input
                  type="file"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                  accept="image/*"
                />
                <label
                  htmlFor="image-upload"
                  className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-[#960130] transition-all duration-300"
                >
                  {loading ? (
                    <div className="flex items-center gap-2 text-[#960130]">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#960130] border-t-transparent"></div>
                      <span className="font-medium text-sm">Đang upload...</span>
                    </div>
                  ) : (
                    <>
                      <span className="text-gray-500 font-medium text-sm">
                        Chọn ảnh
                      </span>
                      <span className="text-xs text-gray-400">
                        PNG, JPG, GIF
                      </span>
                    </>
                  )}
                </label>
              </div>
            </div>

            {/* Active Toggle */}
            <div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="sr-only"
                />
                <div
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition ${
                    isActive ? "bg-gradient-to-r from-[#960130] to-[#B3123D]" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`bg-white w-5 h-5 rounded-full shadow-md transform duration-300 ${
                      isActive ? "translate-x-5" : "translate-x-0"
                    }`}
                  ></div>
                </div>
                <span className="font-medium text-gray-800 text-sm">
                  {isActive ? "Đang hiển thị" : "Đang ẩn"}
                </span>
              </label>
            </div>

            {/* Save + Cancel Buttons */}
            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancel}
                disabled={loading}
                className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 transition disabled:opacity-50"
              >
                Huỷ
              </button>
              <button
                onClick={handleSave}
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-[#960130] to-[#B3123D] text-white rounded-lg font-bold shadow hover:shadow-lg transform hover:-translate-y-0.5 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </div>

          {/* Preview Section */}
          <div className="space-y-4">
            <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg">
              <h3 className="text-sm font-bold text-gray-800 mb-3">Xem trước</h3>
              <div className="p-3 border rounded-lg">
                {imageUrl && (
                  <div className="mb-2">
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="w-full h-20 object-cover rounded-md"
                    />
                  </div>
                )}
                <h4 className="font-bold text-[#960130] text-center mb-1 text-sm">
                  {title || "Tiêu đề popup"}
                </h4>
                <p className="text-gray-600 text-xs text-center leading-relaxed">
                  {description || "Mô tả popup sẽ hiển thị ở đây..."}
                </p>
              </div>
            </div>

            {/* Ảnh hiện tại */}
            {imageUrl && (
              <div className="p-3 border rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2 text-sm">
                  Ảnh hiện tại:
                </h4>
                <img
                  src={imageUrl}
                  alt="Current"
                  className="w-full h-32 object-cover rounded-md"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
