// app/admin/components/order/order.ts

export interface ProductItem {
  name: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  id: string;
  order_code?: string; 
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
// 📦 Các trạng thái đơn hàng
export const ORDER_STATUS: Record<string, string> = {
  pending: "Chờ xác nhận",                  // Khách vừa đặt, chờ shop xác nhận
  confirmed: "Đã xác nhận",                 // Shop xác nhận đơn
  processing: "Đang xử lý",                 // Shop đang đóng gói
  shipping: "Đang giao",                    // Đơn vị vận chuyển đang giao
  delivered: "Đã giao / Hoàn tất",          // Đã giao thành công cho khách
  cancelled: "Đã hủy",                      // Đơn bị hủy
  failed: "Giao thất bại",                  // Giao không thành công
  return_requested: "Yêu cầu trả hàng",     // Khách yêu cầu trả hàng
  returned: "Đã trả hàng (hàng đã về shop)" // Shop đã nhận lại hàng
};

// 🎨 Style hiển thị badge
export const STATUS_STYLE: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-orange-100 text-orange-700",
  shipping: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-600",
  failed: "bg-red-200 text-red-800",
  return_requested: "bg-pink-100 text-pink-700",
  returned: "bg-gray-200 text-gray-700"
};

// 🚚 Tiến trình cơ bản (luồng chuẩn)
export const ORDER_FLOW = [
  "pending",     // Chờ xác nhận
  "confirmed",   // Đã xác nhận
  "processing",  // Đang xử lý
  "shipping",    // Đang giao
  "delivered"    // Đã giao
];

// 🔀 Trạng thái đặc biệt
export const SPECIAL_STATUSES = [
  "cancelled",
  "failed",
  "return_requested",
  "returned"
];

// ✅ Trạng thái kết thúc → khóa dropdown
export const FINAL_STATUSES = [
  "returned",    // Hàng đã về shop
  "cancelled",   // Đã hủy
  "failed"       // Giao thất bại
];

// ⚡ Kiểm tra xem có cho phép nhảy sang trạng thái đặc biệt hay không
export const allowSpecialStatus = (from: string, to: string): boolean => {
  if (FINAL_STATUSES.includes(from)) return false;

  switch (to) {
    case "cancelled":
      // ❌ Chỉ hủy khi chưa giao
      return ["pending", "confirmed", "processing"].includes(from);

    case "failed":
      // ❌ Giao hàng thất bại chỉ khi đang giao
      return from === "shipping";

    case "return_requested":
      // 🔁 Khách chỉ yêu cầu trả hàng khi đơn đã giao thành công
      return from === "delivered";

    case "returned":
      // ✅ Shop chỉ nhận lại hàng khi đã có yêu cầu trả trước đó
      return from === "return_requested";

    default:
      return false;
  }
};

// 📝 Ghi chú hiển thị cho từng trạng thái
export const STATUS_NOTES: Record<string, string> = {
  pending: "Đơn hàng mới được tạo và đang chờ xác nhận từ cửa hàng.",
  confirmed: "Cửa hàng đã xác nhận đơn hàng và chuẩn bị xử lý.",
  processing: "Đơn hàng đang được đóng gói và chuẩn bị giao.",
  shipping: "Đơn hàng đã được giao cho đơn vị vận chuyển.",
  delivered: "Đơn hàng đã được giao thành công và hoàn tất.",
  cancelled: "Đơn hàng đã bị hủy trước khi giao.",
  failed: "Giao hàng không thành công, đơn hàng kết thúc.",
  return_requested: "Khách hàng đã yêu cầu trả lại hàng sau khi nhận.",
  returned: "Cửa hàng đã nhận lại hàng từ khách sau khi trả."
};


// Trạng thái thanh toán (dòng tiền)
export const PAYMENT_STATUS: Record<string, string> = {
  unpaid: "Chưa thanh toán",           // COD chưa giao hoặc chưa trả
  pending: "Đang chờ đối soát",        // COD đã giao nhưng GHTK chưa chuyển tiền / VNPAY đang chờ xác nhận
  paid: "Đã thanh toán",               // Đã nhận được tiền
  failed: "Thanh toán thất bại",       // VNPAY lỗi hoặc hủy
  refunded: "Đã hoàn tiền",            // Hoàn tiền cho khách
};

// Style màu sắc theo trạng thái
export const PAYMENT_STATUS_STYLE: Record<string, string> = {
  unpaid: "bg-yellow-100 text-yellow-800",
  pending: "bg-orange-100 text-orange-700",
  paid: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-purple-100 text-purple-700",
};

// Ghi chú mô tả trạng thái (notes)
export const PAYMENT_STATUS_NOTES: Record<string, string> = {
  unpaid: "Chưa thanh toán (COD chưa giao hoặc khách chưa trả online).",
  pending: "Đang đối soát (tiền COD chưa chuyển / VNPAY chờ xác nhận).",
  paid: "Đã thanh toán, shop đã nhận tiền.",
  failed: "Thanh toán thất bại hoặc bị hủy.",
  refunded: "Tiền đã được hoàn lại cho khách.",
};


// ========================================================================CODE CŨ ======================================================================== //
// export const ORDER_STATUS: Record<string, string> = {
//     pending: "Chờ xác nhận",
//     confirmed: "Đã xác nhận",
//     processing: "Đang xử lý",
//     shipping: "Đang giao",
//     delivered: "Đã giao",
//     completed: "Hoàn tất",
//     cancelled: "Đã hủy",
//     failed: "Giao thất bại",
//     return_requested: "Yêu cầu trả hàng",
//     returned: "Đã trả hàng",
//     refunded: "Đã hoàn tiền",
//   };
  
//   export const STATUS_STYLE: Record<string, string> = {
//     pending: "bg-yellow-100 text-yellow-800",
//     confirmed: "bg-blue-100 text-blue-800",
//     processing: "bg-orange-100 text-orange-700",
//     shipping: "bg-indigo-100 text-indigo-700",
//     delivered: "bg-teal-100 text-teal-700",
//     completed: "bg-green-100 text-green-700",
//     cancelled: "bg-red-100 text-red-600",
//     failed: "bg-red-200 text-red-800",
//     return_requested: "bg-pink-100 text-pink-700",
//     returned: "bg-gray-200 text-gray-700",
//     refunded: "bg-purple-100 text-purple-700",
//   };
  
//   export const ORDER_FLOW = [
//     "pending",          // Chờ xác nhận
//     "confirmed",        // Đã xác nhận
//     "processing",       // Đang xử lý / chuẩn bị
//     "shipping",         // Đang giao
//     "delivered",        // Đã giao
//     "completed",        // Hoàn tất (người dùng nhận hàng & không khiếu nại)
//   ];

//   export const SPECIAL_STATUSES = [
//     "cancelled",        // Đã hủy
//     "failed",           // Giao thất bại
//     "return_requested", // Yêu cầu trả hàng
//     "returned",         // Đã trả hàng
//     "refunded",         // Đã hoàn tiền
//   ];

//  /**
//  * Kiểm tra xem có cho phép chuyển từ trạng thái hiện tại (`from`)
//  * sang trạng thái đặc biệt (`to`) hay không.
//  *
//  * @param from - Trạng thái hiện tại của đơn hàng
//  * @param to - Trạng thái đích muốn chuyển đến
//  * @param paymentMethod - Phương thức thanh toán (chỉ dùng cho "refunded")
//  */
// export const allowSpecialStatus = (
//   from: string,
//   to: string,
//   paymentMethod?: string
// ): boolean => {
//   switch (to) {
//     case "cancelled":
//       // ❌ Chỉ cho phép hủy nếu đơn chưa giao hoặc ship thất bại
//       return ["pending", "confirmed", "processing", "failed"].includes(from);

//     case "failed":
//       // ❌ Giao hàng thất bại chỉ xảy ra nếu đang giao
//       return from === "shipping";

//     case "return_requested":
//       // 🔁 Khách chỉ có thể yêu cầu trả hàng khi đơn đã giao thành công
//       return from === "delivered";

//     case "returned":
//       // ✅ Chuyển sang "đã trả hàng" khi có yêu cầu trả hàng trước đó
//       return from === "return_requested";

//     case "refunded":
//       // 💸 Chỉ hoàn tiền sau khi hàng đã được trả và thanh toán qua bank/ewallet
//       return (
//         from === "returned" &&
//         ["bank", "ewallet"].includes(paymentMethod || "")
//       );

//     case "completed":
//       //Hoàn tất đơn hàng nếu đã giao mà không trả hàng
//       return from === "delivered";

//     default:
//       return false;
//   }
// };

// export const STATUS_NOTES: Record<string, string> = {
//   pending: "Đơn hàng mới được tạo và đang chờ xác nhận từ cửa hàng.",
//   confirmed: "Cửa hàng đã xác nhận đơn hàng và chuẩn bị xử lý.",
//   shipping: "Đơn hàng đã được giao cho đơn vị vận chuyển và đang trên đường tới khách hàng.",
//   completed: "Khách hàng đã nhận được hàng và hoàn tất đơn hàng thành công.",
//   cancelled: "Đơn hàng đã bị hủy bởi khách hàng hoặc cửa hàng trước khi giao hàng.",
//   refunded: "Khách hàng đã được hoàn lại tiền cho đơn hàng này.",
//   return_requested: "Khách hàng đã yêu cầu trả lại hàng sau khi nhận.",
//   returned: "Cửa hàng đã nhận lại hàng từ khách sau khi trả.",
//   failed: "Giao hàng không thành công, đơn hàng không thể hoàn tất.",
// };
