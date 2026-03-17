
// app/api/popup/route.ts
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Popup } from "@/model/Popup"; // 👈 Named import

// GET - lấy popup
export async function GET() {
  await dbConnect();
  const popup = await Popup.findOne().sort({ createdAt: -1 });
  return NextResponse.json(popup);
}

// POST - tạo popup
export async function POST(req: Request) {
  await dbConnect();
  const body = await req.json();

  const popup = await Popup.create({
    title: body.title,
    description: body.description,
    imageUrl: body.imageUrl,
    isActive: body.isActive,
  });

  return NextResponse.json(popup);
}

// PUT - cập nhật popup
export async function PUT(req: Request) {
  await dbConnect();
  const body = await req.json();

  const popup = await Popup.findOneAndUpdate(
    {},
    {
      title: body.title,
      description: body.description,
      imageUrl: body.imageUrl,
      isActive: body.isActive,
    },
    { new: true, upsert: true }
  );

  return NextResponse.json(popup);
}