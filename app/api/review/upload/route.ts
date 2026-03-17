import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { promisify } from "util";

const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);

export const POST = async (req: Request) => {
  const formData = await req.formData();
  const files: string[] = [];

  // Thư mục lưu ảnh
  const uploadDir = path.join(process.cwd(), "public", "uploads/reviews");
  if (!fs.existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true });
  }

  // Duyệt tất cả file
  for (const entry of formData.entries()) {
    const [key, value] = entry;
    if (key === "images" && value instanceof File) {
      const buffer = Buffer.from(await value.arrayBuffer());
      const uniqueName = `${Date.now()}-${value.name}`;
      const filePath = path.join(uploadDir, uniqueName);
      await writeFile(filePath, buffer);
      files.push(`/uploads/reviews/${uniqueName}`);
    }
  }

  // Lấy thêm các field khác (rating, content, variantId)
  const content = formData.get("content")?.toString() || "";
  const rating = Number(formData.get("rating") || 0);
  const variantId = formData.get("variantId")?.toString() || "";

  // TODO: Lưu vào database nếu muốn
  // await db.collection("reviews").insertOne({ content, rating, variantId, images: files });

  return NextResponse.json({ urls: files, content, rating, variantId });
};
