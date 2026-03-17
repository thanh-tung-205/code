import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Comment from "@/model/comments";
import "@/model/user";
import "@/model/products";

export async function GET(
  req: NextRequest,
  context: { params: any }
) {
  await dbConnect();
  try {
    const { productId } = context.params;

    if (!productId) {
      return NextResponse.json(
        { success: false, message: "Thiếu productId" },
        { status: 400 }
      );
    }

    const comments = await Comment.find({ productId, isActive: true }) // chỉ lấy comment hiển thị
      .populate("userId", "username avatar")
      .populate("variantId", "name")
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: comments,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: "Lỗi khi lấy danh sách bình luận",
        error: error.message,
      },
      { status: 500 }
    );
  }
}