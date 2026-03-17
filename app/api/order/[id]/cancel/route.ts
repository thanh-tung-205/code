// app/api/order/[id]/cancel/route.ts
export const runtime = 'nodejs';
import { dbConnect } from "@/lib/mongodb";

import Order from "@/model/order";
import OrderDetail from "@/model/order-detail";
import ProductVariant from "@/model/variants";
import { NextResponse } from "next/server";

export async function PUT(req: Request, context: { params: any }) {
  const orderId = context.params.id; // lấy trực tiếp từ context.params
  await dbConnect();

  try {
    const order = await Order.findById(orderId);

    if (!order) {
      return NextResponse.json({ success: false, message: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    if (order.status !== 'pending') {
      return NextResponse.json({ success: false, message: "Chỉ có thể hủy đơn hàng ở trạng thái 'pending'" }, { status: 400 });
    }

    // Cập nhật tồn kho...
    const orderDetails = await OrderDetail.find({ id_order: order._id });
    await Promise.all(orderDetails.map(async (item) => {
      const variant = await ProductVariant.findById(item.id_product_variant);
      if (variant) {
        variant.stock_quantity += item.quantity;
        variant.sold_quantity = Math.max((variant.sold_quantity || 0) - item.quantity, 0);
        await variant.save();
      }
    }));

    order.status = 'cancelled';
    await order.save();

    return NextResponse.json({ success: true, message: "Đã hủy đơn hàng và cập nhật tồn kho" });
  } catch (error) {
    return NextResponse.json({ success: false, error }, { status: 500 });
  }
}
