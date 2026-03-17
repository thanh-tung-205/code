// lib/orderRules.ts
export const allowPaymentStatus = (
    from: string,
    to: string,
    method: string
  ): boolean => {
    const m = method?.toUpperCase();
    const f = from?.toLowerCase();
    const t = to?.toLowerCase();
  
    if (m === "COD") {
      switch (t) {
        case "unpaid":
          return false;
        case "pending":
          return f === "unpaid"; // giao xong → pending
        case "paid":
          return f === "pending"; // GHTK chuyển tiền → paid
        case "refunded":
          return ["pending", "paid"].includes(f); // khách trả hàng → refund
        default:
          return false;
      }
    }
  
    if (m === "VNPAY") {
      switch (t) {
        case "unpaid":
          return false;
        case "paid":
          return f === "unpaid"; // thanh toán thành công
        case "failed":
          return f === "unpaid"; // lỗi thanh toán
        case "refunded":
          return f === "paid"; // đơn trả hàng → refund
        default:
          return false;
      }
    }
  
    return false;
  };
  