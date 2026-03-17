import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Product from "../../../../model/products";
import Variant from "../../../../model/variants";

async function connectDB() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI as string);
  }
}

export async function POST(req: Request) {
  try {
    const { productId, variantId } = await req.json();
    await connectDB();

    const product = await Product.findById(productId);
    const variant = await Variant.findById(variantId);

    if (!product || !variant) {
      return NextResponse.json({
        reply: "Xin lỗi, không tìm thấy sản phẩm hoặc biến thể này.",
      });
    }   

    const reply =
      variant.stock_quantity > 0
        ? `Dạ, sản phẩm ${product.name} vẫn còn size ${variant.size} màu ${variant.color} (còn ${variant.stock_quantity} sản phẩm).`
        : `Rất tiếc, sản phẩm ${product.name} size ${variant.size} màu ${variant.color} đã hết hàng.`;

    return NextResponse.json({
      reply,
      product: {
        id: product._id,
        name: product.name,
        price: product.price,
        image: product.images?.[0] || "/default.jpg",
        description: product.description,
      },
      variant: {
        id: variant._id,
        size: variant.size,
        color: variant.color,
        stock: variant.stock_quantity,
      },
    });
  } catch (err) {
    console.error("Select Variant API Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}