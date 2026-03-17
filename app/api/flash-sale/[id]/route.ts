// api/flash-sale/[id]/route.ts
import { NextResponse } from "next/server";
export const runtime = 'nodejs';
import { dbConnect } from "@/lib/mongodb";
import FlashSale from "@/model/flash-sale";

export async function PUT(req: Request, { params }: { params: any }) {
    await dbConnect();
    const { id } = params;
    const body = await req.json();
  
    try {
        const start = new Date(body.start_datetime);
        const end = new Date(body.end_datetime);
        
        const updated = await FlashSale.findByIdAndUpdate(
          id,
          {
            ...body,
            start_date: start,
            end_date: end,
            status: body.status ?? "active",
          },
          { new: true }
        );
  
      return NextResponse.json({ message: "Cập nhật thành công", flashSale: updated });
    } catch (error: any) {
      return NextResponse.json(
        { message: "Lỗi cập nhật flash sale", error: error.message },
        { status: 500 }
      );
    }
  }
  