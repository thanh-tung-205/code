// app/api/product/[id]/related/route.ts
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Product from "@/model/products";
import { IProduct } from "../../../../types/product";

export async function GET(
  req: Request,
  { params }: { params: any }
) {
  await dbConnect();

  try {
    const current = await Product.findById(params.id)
      .populate({
        path: "id_category",
        populate: { path: "typeId" },
      })
      .lean<IProduct>(); // 👈 ép kiểu rõ ràng

    if (!current) {
      return NextResponse.json(
        { message: "Không tìm thấy sản phẩm" },
        { status: 404 }
      );
    }

    const related = await Product.find({
      isActive: true,
      id_category: current.id_category?._id, // ✅ TS hiểu đúng
      _id: { $ne: current._id },
    })
      .limit(8)
      .lean<IProduct[]>();

    return NextResponse.json(related, { status: 200 });
  } catch (error: any) {
    console.error("Error fetch related products:", error);
    return NextResponse.json(
      { message: "Lỗi khi lấy sản phẩm liên quan", error: error.message },
      { status: 500 }
    );
  }
}
