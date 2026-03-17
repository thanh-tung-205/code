export const runtime = 'nodejs';
// app/api/payment/vnpay-return/route.ts
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import qs from "qs";
import { dbConnect } from "@/lib/mongodb";
import Order from "@/model/order";

function sortAndEncode(obj: Record<string, string>) {
  const out: Record<string, string> = {};
  Object.keys(obj)
    .sort()
    .forEach((k) => {
      out[k] = encodeURIComponent(String(obj[k])).replace(/%20/g, "+");
    });
  return out;
}

export async function GET(req: NextRequest) {
  await dbConnect();

  const params: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((v, k) => (params[k] = v));

  const secureHash = params["vnp_SecureHash"];
  delete params["vnp_SecureHash"];
  delete params["vnp_SecureHashType"];

  const secret = process.env.VNP_HASHSECRET!;
  if (!secret) {
    return NextResponse.redirect(new URL("/payment/vnpay-return?status=invalid", req.url));
  }

  // sort + encode giống lúc gửi
  const encoded = sortAndEncode(params);
  const signData = qs.stringify(encoded, { encode: false });
  const check = crypto.createHmac("sha512", secret).update(signData, "utf-8").digest("hex");

  // check chữ ký
  if (check !== secureHash) {
    return NextResponse.redirect(new URL("/payment/vnpay-return?status=invalid", req.url));
  }

  // Xử lý kết quả giao dịch
  if (params["vnp_ResponseCode"] === "00") {
    try {
      const orderId = params["vnp_OrderInfo"]?.replace("Thanh toan don ", "").trim();

      const order = await Order.findOneAndUpdate(
        { _id: orderId },
        { 
          payment_status: "paid", 
          status: "pending",
          vnp_TxnRef: params["vnp_TxnRef"] 
        },
        { new: true }
      );

      if (!order) {
        return NextResponse.redirect(new URL("/payment/vnpay-return?status=fail", req.url));
      }

      return NextResponse.redirect(
        new URL(`/payment/vnpay-return?status=success&orderId=${order._id}`, req.url)
      );
    } catch (error) {
      return NextResponse.redirect(new URL("/payment/vnpay-return?status=fail", req.url));
    }
  }

  // 🚀 THÊM DÒNG NÀY ĐỂ RETURN FAIL NẾU KHÔNG PHẢI SUCCESS
  return NextResponse.redirect(new URL("/payment/vnpay-return?status=fail", req.url));
}
