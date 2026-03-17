// app/api/product/recommend/route.ts
import { NextResponse } from "next/server";
export const runtime = 'nodejs';
import { dbConnect } from "@/lib/mongodb";
import Product from "@/model/products";

export async function GET() {
  await dbConnect();

  try {
    const products = await Product.find({ isActive: true }).lean();

    // random 8 sản phẩm (hoặc số tuỳ bạn)
    const shuffled = products.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 8);

    return NextResponse.json(selected);
  } catch (err) {
    return NextResponse.json(
      { message: "Lỗi khi lấy sản phẩm gợi ý", error: (err as Error).message },
      { status: 500 }
    );
  }
}
