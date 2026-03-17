// app/api/order/[id]/payment/route.ts
export const runtime = "nodejs";
import { dbConnect } from "@/lib/mongodb";
import Order from "@/model/order";
import { NextResponse } from "next/server";
import { allowPaymentStatus } from "@/lib/orderRules";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
    await dbConnect();
  
    try {
      const { id } = await context.params;  // ✅ phải await
      const { payment_status } = await req.json();
  
      const order = await Order.findById(id);  

    if (!order) {
      return NextResponse.json({ message: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    // rule check
    if (
      !allowPaymentStatus(
        order.payment_status,
        payment_status,
        order.paymentMethod
      )
    ) {
      return NextResponse.json(
        {
          message: `Không thể chuyển từ trạng thái "${order.payment_status}" sang "${payment_status}" với phương thức ${order.paymentMethod}`,
        },
        { status: 400 }
      );
    }

    // update
    order.payment_status = payment_status;
    order.updatedAt = new Date();
    await order.save();

    return NextResponse.json({ message: "Cập nhật thành công", payment_status });
  } catch (error: any) {
    console.error("Lỗi PATCH payment_status:", error);
    return NextResponse.json({ message: error.message || "Lỗi server" }, { status: 500 });
  }
}
