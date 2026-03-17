import { NextRequest, NextResponse } from "next/server";
export const runtime = "nodejs";

import { dbConnect } from "@/lib/mongodb";
import Comment from "@/model/comments";
import "@/model/user";
import "@/model/products";

// cần để req.formData() đọc file
export const config = {
  api: { bodyParser: false },
};

// helper: File -> base64
async function fileToBase64(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  return `data:${file.type};base64,${buffer.toString("base64")}`;
}

// GET 1 bình luận theo ID
export async function GET(
  request: NextRequest,
  { params }: { params: any }
) {
  await dbConnect();
  try {
    const comment = await Comment.findById(params.id)
      .populate("productId") // sản phẩm
      .populate("userId") // user
      .populate("variantId"); // biến thể

    if (!comment) {
      return NextResponse.json(
        { message: "Không tìm thấy bình luận" },
        { status: 404 }
      );
    }

    return NextResponse.json(comment);
  } catch (error) {
    return NextResponse.json(
      { message: "Lỗi khi lấy bình luận", error },
      { status: 500 }
    );
  }
}

// PUT cập nhật bình luận
export async function PUT(req: Request, { params }: { params: any }) {
  await dbConnect();
  try {
    const comment = await Comment.findById(params.id);
    if (!comment) return NextResponse.json({ message: "Không tìm thấy bình luận" }, { status: 404 });

    const data = await req.json();
    comment.content = data.content ?? comment.content;
    comment.rating = data.rating ?? comment.rating;
    comment.variantId = data.variantId ?? comment.variantId;
    comment.images = data.images ?? comment.images;

    await comment.save();

    // populate để trả về cho frontend hiển thị đầy đủ
    const populated = await Comment.findById(comment._id)
      .populate({ path: "productId", select: "name" })
      .populate({ path: "variantId", select: "name" })
      .populate({ path: "userId", select: "name" });

    return NextResponse.json({ success: true, comment: populated });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Lỗi khi cập nhật bình luận" }, { status: 500 });
  }
}

// DELETE bình luận
export async function DELETE(
  req: Request,
  { params }: { params: any }
) {
  const { id } = params;
  await dbConnect();

  try {
    const deleted = await Comment.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        { message: "Không tìm thấy bình luận" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Xóa bình luận thành công" },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json({ error: "Lỗi server" }, { status: 500 });
  }
}
