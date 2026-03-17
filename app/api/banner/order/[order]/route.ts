// app/api/banner/order/[order]/route.ts
import { NextRequest, NextResponse } from "next/server";
export const runtime = 'nodejs';

import { dbConnect } from "@/lib/mongodb";
import Banner from "@/model/banner";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ order: string }> }
) {
  await dbConnect();
  try {
    const { order } = await context.params;   // 👈 phải await
    const orderNum = Number(order);

    const doc = await Banner.findOne({ order: orderNum, isActive: true });
    return doc
      ? NextResponse.json(doc, { status: 200 })
      : NextResponse.json({ message: "Không tìm thấy banner" }, { status: 404 });
  } catch (e) {
    console.error("Order API error:", e);
    return NextResponse.json({ message: "Lỗi server" }, { status: 500 });
  }
}
