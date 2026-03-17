import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Comment from "@/model/comments";

// PUT: update trạng thái hiển thị/ẩn
export async function PUT(
  req: Request,
  { params }: { params: any }
) {
  try {
    await dbConnect();
    const { isActive } = await req.json();

    if (typeof isActive !== "boolean") {
      return NextResponse.json(
        { error: "isActive phải là boolean" },
        { status: 400 }
      );
    }

    // update trạng thái
    const result = await Comment.updateOne(
      { _id: params.id },
      { $set: { isActive } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy bình luận" },
        { status: 404 }
      );
    }

    // query lại bản ghi mới để trả về (populate user + product)
    const refreshed = await Comment.findById(params.id)
      .populate("userId", "username")
      .populate("productId", "name image");

    return NextResponse.json({
      message: "Cập nhật trạng thái thành công",
      comment: {
        id: refreshed?._id,
        product: refreshed?.productId?.name,
        image: refreshed?.productId?.image,
        user: refreshed?.userId?.username,
        content: refreshed?.content,
        stars: refreshed?.rating,
        createdAt: refreshed?.createdAt,
        isActive: refreshed?.isActive,
        reviewImages: refreshed?.images || [],
      },
    });
  } catch (err: any) {
    console.error("❌ Lỗi update status:", err);
    return NextResponse.json(
      { error: "Lỗi server khi cập nhật trạng thái" },
      { status: 500 }
    );
  }
}
