export const runtime = 'nodejs';
// File : app/api/product/new/route.ts
import { NextResponse } from "next/server";
import { dbConnect } from '../../../../lib/mongodb';
import Product from '../../../../model/products';
import { isNewProduct } from "../../../../lib/date-utils"; 

export async function GET() {
  try {
    await dbConnect();

    const products = await Product.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();

    // lọc theo isNewProduct
    const newProducts = products.filter((p: any) =>
      isNewProduct(p.createdAt)
    );

    return NextResponse.json(newProducts, { status: 200 });
  } catch (error: any) {
    console.error("Error fetch new products:", error);
    return NextResponse.json(
      { message: "Lỗi khi lấy sản phẩm mới" },
      { status: 500 }
    );
  }
}