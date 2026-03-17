// app/api/payment/vnpay/route.ts
import { NextRequest, NextResponse } from "next/server";
export const runtime = 'nodejs';
import crypto from "crypto";
import qs from "qs";
import dayjs from "dayjs";

function toIPv4(req: NextRequest) {
  const xf = req.headers.get("x-forwarded-for");
  if (!xf) return "127.0.0.1";
  const first = xf.split(",")[0].trim();
  return first === "::1" ? "127.0.0.1" : first;
}

// VNP: encode từng value rồi thay space = '+'
function sortAndEncode(obj: Record<string, string | number>) {
  const out: Record<string, string> = {};
  Object.keys(obj)
    .sort()
    .forEach((k) => {
      out[k] = encodeURIComponent(String(obj[k])).replace(/%20/g, "+");
    });
  return out;
}

function buildTxnRef() {
  const ts = dayjs().format("YYMMDDHHmmss");
  const rnd = Math.floor(100000 + Math.random() * 900000);
  return `${ts}${rnd}`; // chỉ số
}

export async function POST(req: NextRequest) {
  const { amount, orderId } = await req.json();

  const vnp_TmnCode = process.env.VNP_TMN_CODE || process.env.NEXT_PUBLIC_VNP_TMNCODE;
  const vnp_HashSecret = process.env.VNP_HASHSECRET!;
  const vnp_ReturnUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/api/payment/vnpay-return`;

  if (!vnp_TmnCode || !vnp_HashSecret || !vnp_ReturnUrl) {
    return NextResponse.json({ error: "Missing VNPAY envs" }, { status: 500 });
  }

  const amtVnd = Math.max(10000, Math.round(Number(amount || 0)));
  const raw: Record<string, string | number> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode,
    vnp_Amount: amtVnd * 100,           
    vnp_CurrCode: "VND",
    vnp_TxnRef: buildTxnRef(),          
    vnp_OrderInfo: `Thanh toan don ${orderId}`,
    vnp_OrderType: "other",
    vnp_ReturnUrl,
    vnp_Locale: "vn",
    vnp_IpAddr: toIPv4(req),
    vnp_CreateDate: dayjs().format("YYYYMMDDHHmmss"),
    vnp_ExpireDate: dayjs().add(15, "minute").format("YYYYMMDDHHmmss"),
  };

  // 1) sort + encode value
  const encoded = sortAndEncode(raw);

  // 2) sign trên chuỗi KHÔNG encode thêm
  const signData = qs.stringify(encoded, { encode: false });
  const vnp_SecureHash = crypto
    .createHmac("sha512", vnp_HashSecret)
    .update(signData, "utf-8")
    .digest("hex");


  const payUrl =
    "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?" +
    qs.stringify({ ...encoded, vnp_SecureHash }, { encode: false });



  return NextResponse.json({ vnpUrl: payUrl }, { headers: { "Cache-Control": "no-store" } });
}
