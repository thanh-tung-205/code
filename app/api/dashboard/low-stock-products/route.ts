// File: app/api/dashboard/low-stock-products/route.ts
import { NextResponse } from "next/server";
export const runtime = 'nodejs';
import { dbConnect } from "@/lib/mongodb";
import ProductVariant from "@/model/variants";
import "../../../../model/products";

export async function GET() {
  await dbConnect();

  try {
    const variants = await ProductVariant.find({
      stock_quantity: { $lte: 20 },  // <= 20
      isActive: true                 // lọc trực tiếp ở Variant
    })
    .populate("id_product", "name")   // chỉ cần tên product
    .sort({ stock_quantity: 1 })
    .limit(50);
    
    const products = variants
      .filter(v => v.id_product) // chỉ lấy variant còn liên kết product
      .map(v => ({
        id: v._id.toString(),
        name: `${v.id_product?.name || "Không rõ tên"}${v.name ? ` - ${v.name}` : ""}`,
        stock: v.stock_quantity
      }));

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Lỗi lấy sản phẩm gần hết hàng:", error);
    return NextResponse.json({ products: [] }, { status: 500 });
  }
}