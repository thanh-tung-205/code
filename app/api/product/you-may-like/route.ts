export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Product from "@/model/products";

export async function GET() {
  try {
    await dbConnect();

    // lấy sản phẩm đang active, sort theo viewCount giảm dần
    const products = await Product.find({ isActive: true })
      .sort({ viewCount: -1, createdAt: -1 }) // nhiều view nhất trước, mới nhất ưu tiên
      .limit(12) // giới hạn 12 sản phẩm gợi ý
      .lean();

    return NextResponse.json(products, { status: 200 });
  } catch (error: any) {
    console.error("Error fetch you may like products:", error);
    return NextResponse.json(
      { message: "Lỗi khi lấy sản phẩm gợi ý" },
      { status: 500 }
    );
  }
}
