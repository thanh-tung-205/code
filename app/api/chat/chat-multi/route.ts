// app/api/chat/chat-multi/route.ts
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import OpenAI from "openai";
import Product from "../../../../model/products";
import Variant from "../../../../model/variants";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function connectDB() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI as string);
  }
}

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    await connectDB();

    // 1. Phân tích câu hỏi
    const analysis = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Bạn là AI phân tích nhu cầu mua sắm cho shop AURA.
          Yêu cầu: Trích xuất từ câu hỏi và trả về JSON:
          {
            "keyword": "tên sản phẩm",
            "quantity": "số lượng sản phẩm cần hiển thị (mặc định 3 nếu không có)"
          }
          Chỉ trả JSON, không thêm gì khác.`
        },
        { role: "user", content: message }
      ],
      response_format: { type: "json_object" }
    });

    const parsed = JSON.parse(analysis.choices[0].message?.content || "{}");
    const keyword = parsed.keyword || "";
    const quantity = parsed.quantity ? parseInt(parsed.quantity, 10) : 3;

    // ✅ Kiểm tra keyword trước khi query
        if (!keyword || keyword.length < 2) {
            return NextResponse.json({
            reply: "Xin lỗi, mình chưa hiểu sản phẩm bạn muốn tìm. Bạn có thể thử lại với tên sản phẩm cụ thể hơn không?",
            products: []
            });
        }
    // 2. Tìm sản phẩm theo keyword
    const products = await Product.find({
      name: { $regex: keyword, $options: "i" },
      isActive: true
    }).limit(quantity);

    if (!products.length) {
      return NextResponse.json({
        reply: `Xin lỗi, mình không tìm thấy sản phẩm nào cho từ khóa "${keyword}".`,
        products: []
      });
    }

    // 3. Lấy variants cho từng sản phẩm
    const productsWithVariants = await Promise.all(
      products.map(async (p) => {
        const v = await Variant.find({ id_product: p._id, isActive: true });
        return {
          id: p._id,
          name: p.name,
          price: p.price,
          image: p.images?.[0] || "/default.jpg",
          description: p.description,
          sale: p.sale || 0,
          variants: v.map((x) => ({
            id: x._id,
            size: x.size,
            color: x.color,
            stock: x.stock_quantity,
            price: x.price,
            sale: x.sale || 0
          }))
        };
      })
    );

    return NextResponse.json({
      reply: `Đây là ${productsWithVariants.length} sản phẩm "${keyword}" mà mình tìm thấy:`,
      products: productsWithVariants
    });
  } catch (err) {
    console.error("Chat-Multi API Error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
