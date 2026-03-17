// model/Popup.ts
import mongoose, { Schema, models } from "mongoose";

const PopupSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    imageUrl: { type: String },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Dùng models.Popup nếu đã tồn tại (tránh lỗi khi hot reload)
export const Popup = models.Popup || mongoose.model("Popup", PopupSchema);
  