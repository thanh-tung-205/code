// model/order-detail.ts
import mongoose from "mongoose";

const OrderDetailSchema = new mongoose.Schema(
  {
    id_order: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Order", 
      required: true 
    },
    id_product_variant: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Variant", 
      required: true 
    },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },

    // 🔽 thêm các trường mới
    color: { type: String },   // ví dụ: "Đỏ"
    hex: { type: String },     // ví dụ: "#FF0000"
    size: { type: String },    // ví dụ: "L"
  },
  { timestamps: true }
);


export default mongoose.models.OrderDetail || mongoose.model("OrderDetail", OrderDetailSchema);

// import mongoose, { Schema, models } from "mongoose";

// const OrderDetailSchema = new Schema(
//   {
//     id_order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
//     id_product_variant: { type: Schema.Types.ObjectId, ref: "ProductVariant", required: true },
//     quantity: { type: Number, required: true },
//     price: { type: Number, required: true },
//   },
//   { timestamps: true }
// );

// // ✅ dùng models để tránh lỗi "Use mongoose.model(name, schema)"
// const OrderDetail = models.OrderDetail || mongoose.model("OrderDetail", OrderDetailSchema);

// export default OrderDetail;
