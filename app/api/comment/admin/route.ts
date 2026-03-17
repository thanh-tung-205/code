import { NextResponse } from "next/server";
export const runtime = "nodejs";
import { dbConnect } from "@/lib/mongodb";
import Comment from "@/model/comments";
import "@/model/user";
import "@/model/products";

export async function GET() {
  await dbConnect();
  try {
    const comments = await Comment.find({})
      .populate("userId", "username") // chỉ lấy name
      .populate("productId", "name")
      .sort({ createdAt: -1 });

    const data = comments.map((c) => ({
      _id: c._id,
      user: {
        _id: c.userId?._id,
        name: c.userId?.username || "Người dùng",
      },
      product: {
        _id: c.productId?._id,
        name: c.productId?.name,
      },
      variantId: c.variantId,
      orderId: c.orderId,
      rating: c.rating,
      content: c.content,
      reviewImages: c.images || [], // ảnh người dùng upload khi đánh giá
      createdAt: c.createdAt,
      isActive: c.isActive,
    }));

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("❌ Lỗi khi GET comments:", error);
    return NextResponse.json(
      { message: "Lỗi khi lấy danh sách bình luận", error },
      { status: 500 }
    );
  }
}
