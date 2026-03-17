// File: app/api/blog/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
export const runtime = 'nodejs';
import { dbConnect } from "../../../../lib/mongodb";
import Blog from "../../../../model/blogs";
import mongoose from "mongoose";

// GET: Lấy 1 blog theo ID
export async function GET(
  req: NextRequest,
  context: any   // 👈 bắt buộc để any cho build không lỗi
) {
  await dbConnect();
  const { id } = context.params;  // 👈 lấy id từ context.params

  try {
    const blog = await Blog.findById(id).populate("id_user", "name email _id");
    if (!blog) {
      return NextResponse.json(
        { message: "Không tìm thấy blog" },
        { status: 404 }
      );
    }
    return NextResponse.json(blog);
  } catch (error) {
    console.error("Lỗi khi lấy blog:", error);
    return NextResponse.json({ message: "Lỗi server" }, { status: 500 });
  }
}

// PUT: Cập nhật blog
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  const { id } = await params;

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ message: "ID không hợp lệ" }, { status: 400 });
  }

  try {
    const data = await request.json();
    const existingBlog = await Blog.findById(id);

    if (!existingBlog) {
      return NextResponse.json(
        { message: "Không tìm thấy blog" },
        { status: 404 }
      );
    }

    const updatedBlog = await Blog.findByIdAndUpdate(
      id,
      {
        title: data.title ?? existingBlog.title,
        subcontent: data.subcontent ?? existingBlog.subcontent,
        content: data.content ?? existingBlog.content,
        images: Array.isArray(data.images) ? data.images : existingBlog.images,
        isHidden:
          typeof data.isHidden === "boolean"
            ? data.isHidden
            : existingBlog.isHidden,
        isScheduled:
          typeof data.isScheduled === "boolean"
            ? data.isScheduled
            : existingBlog.isScheduled,
        scheduled_at: data.scheduled_at ?? existingBlog.scheduled_at,
      },
      { new: true }
    );

    return NextResponse.json(updatedBlog, { status: 200 });
  } catch (error) {
    console.error("Lỗi cập nhật blog:", error);
    return NextResponse.json({ message: "Lỗi server" }, { status: 500 });
  }
}
