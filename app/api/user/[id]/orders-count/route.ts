// File: app/api/user/[id]/orders-count/route.ts
// import { dbConnect } from "@/lib/mongodb";
// import Order from "@/model/order";
// import { NextResponse } from "next/server";

// export async function GET(_: Request, { params }: { params: any }) {
//   await dbConnect();

//   try {
//     const orderCount = await Order.countDocuments({
//       id_user: params.id,
//       status: { $in: ["cancelled", "failed"] }, // Các đơn được tính là "bơm"
//     });

//     return NextResponse.json({ count: orderCount });
//   } catch (error) {
//     return NextResponse.json({ error: "Lỗi server" }, { status: 500 });
//   }
// }

// import { NextResponse } from "next/server";
// import { dbConnect } from "@/lib/mongodb";
// import Order from "@/model/order";

// export async function GET(request: Request) {
//   const url = new URL(request.url);
//   const id = url.pathname.split("/")[3]; // Vì path là /api/user/[id]/orders-count

//   await dbConnect();

//   try {
//     const orderCount = await Order.countDocuments({
//       id_user: id,
//       status: { $in: ["cancelled", "failed"] },
//     });

//     return NextResponse.json({ count: orderCount });
//   } catch (error) {
//     return NextResponse.json({ error: "Lỗi server" }, { status: 500 });
//   }
// }



// import { NextResponse } from "next/server";
// import { dbConnect } from "@/lib/mongodb";
// import Order from "@/model/order";

// export async function GET(
//   _req: Request,
//   { params }: { params: any }
// ) {
//   await dbConnect();
//   try {
//     const count = await Order.countDocuments({
//       id_user: params.id,
//       status: { $in: ["cancelled", "failed"] },
//     });
//     return NextResponse.json({ count }, { status: 200 });
//   } catch (e) {
//     console.error("orders-count error:", e);
//     return NextResponse.json({ count: 0 }, { status: 200 });
//   }
// }
export const runtime = 'nodejs';

// app/api/user/[id]/orders-count/route.ts
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Order from "@/model/order";
import mongoose from "mongoose";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  await dbConnect();

  // chọn mode đếm: ?type=all | failed (mặc định: failed = cancelled+failed)
  const { searchParams } = new URL(req.url);
  const type = (searchParams.get("type") || "failed").toLowerCase();

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    // vẫn cho phép string id nếu schema dùng string
    // nhưng nếu bạn dùng ObjectId trong DB thì invalid id nên trả 400
    // Tùy bạn: mình giữ 400 cho rõ ràng.
    // Nếu muốn chấp nhận string id, hãy bỏ check này.
    // return NextResponse.json({ error: "Thiếu hoặc ID không hợp lệ" }, { status: 400 });
  }

  // Chuẩn bị 2 giá trị: ObjectId và string (để khớp mọi kiểu schema)
  const oid = mongoose.Types.ObjectId.isValid(id)
    ? new mongoose.Types.ObjectId(id)
    : null;

  // Thử khớp theo 2 kiểu và 2 tên field thường gặp
  // id_user: ObjectId | string
  // userId:  ObjectId | string  (nếu schema bạn dùng tên khác, bổ sung thêm)
  const idMatch = {
    $or: [
      ...(oid ? [{ id_user: oid }, { userId: oid }] : []),
      { id_user: id },
      { userId: id },
    ],
  };

  // filter status
  const statusFilter =
    type === "all" ? {} : { status: { $in: ["cancelled", "failed"] } };

  try {
    const count = await Order.countDocuments({ ...idMatch, ...statusFilter });
    return NextResponse.json({ count });
  } catch (error) {
    console.error("Lỗi đếm đơn hàng:", error);
    return NextResponse.json({ error: "Lỗi server" }, { status: 500 });
  }
}
