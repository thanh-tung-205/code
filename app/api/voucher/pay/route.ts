// GET /api/voucher/pay/route.ts
import { NextResponse } from "next/server";
import { dbConnect } from "../../../../lib/mongodb";
import Voucher from "../../../../model/voucher";

export async function GET(req: Request) {
  try {
    await dbConnect();
    const now = new Date();
    const { searchParams } = new URL(req.url);
    const totalPrice = Number(searchParams.get("totalPrice") || 0);

    const vouchers = await Voucher.find({
      status: "active",
      start_day: { $lte: now },
      end_day: { $gte: now },
      quantity: { $gt: 0 },
      $or: [
        { min_order_value: { $lte: totalPrice } },
        { min_order_value: { $exists: false } }, 
      ],
    }).lean();

    return NextResponse.json({ vouchers });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}



