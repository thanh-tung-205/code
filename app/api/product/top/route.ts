// app/api/product/top/route.ts
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Product from "@/model/products";

export async function GET() {
  try {
    await dbConnect();

    const products = await Product.find({ isActive: true })
      .sort({ viewCount: -1 })
      .limit(4)
      .select("name price images viewCount") // lấy đủ data
      .lean();

    return NextResponse.json(products, { status: 200 });
  } catch (err) {
    console.error("Top products API error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
