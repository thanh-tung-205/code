// app/api/payment/vnpay-refund/route.ts
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import qs from "qs";
import dayjs from "dayjs";
import { dbConnect } from "@/lib/mongodb";
import Order from "@/model/order";

export const runtime = "nodejs";

// Hàm sort + encode giống VNPAY
function sortAndEncode(obj: Record<string, string | number>) {
  const out: Record<string, string> = {};
  Object.keys(obj)
    .sort()
    .forEach((k) => {
      out[k] = encodeURIComponent(String(obj[k])).replace(/%20/g, "+");
    });
  return out;
}

export async function POST(req: NextRequest) {
  await dbConnect();

  const { orderId, amount } = await req.json();
  if (!orderId || !amount) {
    return NextResponse.json(
      { success: false, message: "Thiếu dữ liệu orderId hoặc amount" },
      { status: 400 }
    );
  }

  const order = await Order.findById(orderId);
  if (!order) {
    return NextResponse.json(
      { success: false, message: "Không tìm thấy đơn hàng" },
      { status: 404 }
    );
  }

 // Env VNPAY
const vnp_TmnCode =
process.env.VNP_TMN_CODE || process.env.NEXT_PUBLIC_VNP_TMNCODE;
const vnp_HashSecret = process.env.VNP_HASHSECRET!;
const vnp_Url =
"https://sandbox.vnpayment.vn/merchant_webapi/merchant.html"; // sandbox URL refund

if (!vnp_TmnCode) {
return NextResponse.json(
  { success: false, message: "Thiếu cấu hình VNP_TMN_CODE" },
  { status: 500 }
);
}
  // Tạo refundRequestId duy nhất
  const refundRequestId = dayjs().format("YYMMDDHHmmss") + Math.floor(100000 + Math.random() * 900000);

  // Dữ liệu refund
  const data: Record<string, string | number> = {
    vnp_Version: "2.1.0",
    vnp_Command: "refund",
    vnp_TmnCode: vnp_TmnCode,
    vnp_TxnRef: order.vnp_TxnRef,                             // mã giao dịch gốc
    vnp_TransactionDate: dayjs(order.vnp_CreateDate).format("YYYYMMDDHHmmss"), // ngày tạo giao dịch gốc
    vnp_Amount: Math.round(Number(amount) * 100),             // VNPAY nhân 100
    vnp_TransactionType: "02",                                // 02 = Refund
    vnp_OrderInfo: `Refund đơn ${orderId}`,
    vnp_RefundOrderType: "other",
    vnp_RefundMoney: Math.round(Number(amount) * 100),
    vnp_CreateDate: dayjs().format("YYYYMMDDHHmmss"),         // ngày tạo request refund
    vnp_RefundId: refundRequestId,                            // id riêng cho request refund
  };

  // Encode + sign
  const encoded = sortAndEncode(data);
  const signData = qs.stringify(encoded, { encode: false });
  const vnp_SecureHash = crypto.createHmac("sha512", vnp_HashSecret).update(signData).digest("hex");

  const url = `${vnp_Url}?${qs.stringify({ ...encoded, vnp_SecureHash }, { encode: false })}`;

  try {
    // Gọi sandbox VNPAY
    const res = await fetch(url);
    const text = await res.text(); // trả về HTML / JSON sandbox

    // Lưu trạng thái refund trong DB
    order.payment_status = "refunded"; // thay vì cancelled
    order.status = "cancelled";
    order.refund_amount = amount;
    order.refund_date = new Date();
    await order.save();

    return NextResponse.json({
      success: true,
      message: "Hoàn tiền thành công (sandbox)",
      refundUrl: url,
      rawResponse: text,
      order: {
        _id: order._id,
        status: order.status,
        payment_status: order.payment_status,
        refund_amount: order.refund_amount,
      },
    });
  } catch (err) {
    console.error("Lỗi refund VNPAY:", err);
    return NextResponse.json(
      { success: false, message: "Lỗi khi gọi VNPAY sandbox", error: err },
      { status: 500 }
    );
  }
}
