import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Comment from "@/model/comments";
import "@/model/user";
import "@/model/products";
import mongoose from "mongoose";

export const runtime = "nodejs";

// GET: Lấy danh sách comment theo orderId / userId / variantId
export async function GET(req: Request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId");
    const userId = searchParams.get("userId");
    const variantId = searchParams.get("variantId");

   const filter: any = {};
if (orderId) filter.orderId = new mongoose.Types.ObjectId(orderId);
if (userId) filter.userId = new mongoose.Types.ObjectId(userId);
if (variantId) filter.variantId = new mongoose.Types.ObjectId(variantId);

const comments = await Comment.find(filter)
  .populate("userId", "name")
  .populate("productId", "name")
  .sort({ createdAt: -1 });

   

    const data = comments.map((c) => ({
      _id: c._id,
      userId: c.userId,
      productId: c.productId,
      variantId: c.variantId,
      orderId: c.orderId,
      rating: c.rating,
      content: c.content,
      images: c.images || [],
      createdAt: c.createdAt,
    }));

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /api/comment error:", error);
    return NextResponse.json(
      { message: "Lỗi khi lấy danh sách bình luận", error },
      { status: 500 }
    );
  }
}

// POST: Thêm mới comment
export async function POST(req: Request) {
  await dbConnect();
  try {
    const { userId, orderId, productId, variantId, rating, content, images = [] } = await req.json();

    if (!userId || !orderId || !productId || !variantId || !rating) {
      return NextResponse.json({ error: "Thiếu dữ liệu" }, { status: 400 });
    }

    // Kiểm tra đã đánh giá chưa
    const existing = await Comment.findOne({ userId, orderId, variantId });
    if (existing) {
      return NextResponse.json({ error: "Sản phẩm này bạn đã đánh giá rồi", review: existing }, { status: 400 });
    }

    const review = await Comment.create({ userId, orderId, productId, variantId, rating, content, images });

    return NextResponse.json({ success: true, review });
  } catch (err) {
    console.error("❌ Lỗi tạo review:", err);
    return NextResponse.json({ error: "Lỗi server" }, { status: 500 });
  }
}
