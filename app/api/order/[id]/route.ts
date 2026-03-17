// app/api/order/[id]/route.ts
import { dbConnect } from "@/lib/mongodb";
import Order from "@/model/order";
import OrderDetail from "@/model/order-detail";
import Variant from "@/model/variants";
import Product from "@/model/products";
import { NextResponse } from "next/server";
import "@/model/user";
import "@/model/voucher";

export async function GET(_: Request, { params }: { params: any }) {
  await dbConnect();

  try {
    // Lấy order
    const order = await Order.findById(params.id)
      .populate("id_user")
      .populate("id_voucher");

    if (!order) {
      return NextResponse.json(
        { message: "Không tìm thấy đơn hàng" },
        { status: 404 }
      );
    }

    // Lấy sản phẩm trong đơn hàng, populate variant + product
    const products = await OrderDetail.find({ id_order: params.id }).populate({
      path: "id_product_variant",
      model: Variant,
      populate: {
        path: "id_product",
        model: Product,
      },
    });

    // Trả dữ liệu
    return NextResponse.json({
      _id: order._id,
      id: order.displayId || order._id.toString().slice(-6).toUpperCase(),
      id_user: order.id_user?._id,
      // ✅ Ưu tiên lấy từ order, fallback sang user
      customerName: order.receiver_name || order.id_user?.username || "Ẩn danh",
      phone: order.receiver_phone || order.id_user?.phone || "Không có",
      address: order.address || "Chưa có địa chỉ",

      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      status: order.status,

      paymentMethod: order.paymentMethod || "COD",
      payment_status: order.payment_status || "unpaid",

      shippingPartner: order.shippingPartner || "GHTK",
      shippingFee: order.shipping_fee || 0,
      discount: order.discount || 0,
      total: order.total,
      note: order.note || "",

      products,
    });
  } catch (error: any) {
    console.error("Lỗi GET đơn hàng theo id:", error);
    return NextResponse.json(
      { message: error.message || "Lỗi server" },
      { status: 500 }
    );
  }
}
