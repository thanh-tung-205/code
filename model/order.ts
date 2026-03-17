import mongoose from "mongoose";

// Hàm tạo mã ngắn 6 ký tự
function generateShortCode(length = 6) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

const OrderSchema = new mongoose.Schema(
  {
    id_user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    id_voucher: { type: mongoose.Schema.Types.ObjectId, ref: "Voucher" },

    // Tổng tiền sản phẩm (chưa gồm phí ship & giảm giá)
    sub_total: { type: Number, required: true },

    // Phí vận chuyển
    shipping_fee: { type: Number, required: true },

    // Tổng giảm giá (voucher, khuyến mãi,...)
    discount: { type: Number, default: 0 },

    // Tổng tiền phải thanh toán
    total: { type: Number, required: true },

    // Thông tin người nhận
    receiver_name: { type: String, required: true },
    receiver_phone: { type: String, required: true },
    address: { type: String, required: true },

    // Ghi chú đơn hàng
    note: { type: String, default: "" },

    // Phương thức vận chuyển
    shipping_type: {
      type: String,
      enum: ["road", "fly"],
      default: "road",
    },

      // 🔑 Đơn vị vận chuyển
      shippingPartner: {
        type: String,
        enum: ["GHTK"], // sau này dễ mở rộng thêm GHN, ViettelPost...
        default: "GHTK",
      },

    // Phương thức thanh toán
    paymentMethod: {
      type: String,
      enum: ["COD", "VNPAY"],
      default: "COD",
    },

    // Trạng thái thanh toán
    payment_status: {
      type: String,
      enum: [
        "unpaid",    // Chưa thanh toán (COD, khách chưa trả tiền)
        "paid",      // Đã thanh toán (Online hoặc COD đã thu được)
        "pending",   // Đang chờ đối soát / chờ cổng thanh toán xác nhận
        "failed",    // Thanh toán thất bại (VNPAY lỗi, khách hủy khi thanh toán)
        "refunded"   // Đã hoàn tiền cho khách
      ],
      default: "unpaid",
    },
    
    status: {
      type: String,
      enum: [
        "pending",          // Chờ xác nhận
        "confirmed",        // Đã xác nhận
        "processing",       // Đang xử lý
        "shipping",         // Đang giao
        "delivered",        // Đã giao / Hoàn tất
        "cancelled",        // Đã hủy
        "failed",           // Giao thất bại
        "return_requested", // Yêu cầu trả hàng
        "returned",         // Đã trả hàng (hàng đã về shop)
        "refunded"          // Đã hoàn tiền
      ],
      default: "pending",
    },

    // Mã đơn hàng GHTK nếu có
    ghtk_order_code: { type: String },

    // Trạng thái đồng bộ với GHTK
    ghtk_status: { type: String, default: "Chưa tạo đơn" },

    // Mã hiển thị cố định cho người dùng
    displayId: { type: String, unique: true, index: true },
    
  },
  { timestamps: true }
);

OrderSchema.pre("save", async function (next) {
  if (!this.displayId) {
    let code: string = "";   // ✅ gán giá trị ban đầu
    let exists: boolean = true;

    while (exists) {
      code = generateShortCode(6);
      exists = !!(await mongoose.models.Order.findOne({ displayId: code }));
    }

    this.displayId = code;
  }
  next();
});



export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
