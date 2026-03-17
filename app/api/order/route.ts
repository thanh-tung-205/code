// File: app/api/order/route.ts
export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Order from "@/model/order";
import OrderDetail from "@/model/order-detail";
import User from "@/model/user";
import "@/model/user";
import "@/model/variants";
import "@/model/products";
import mongoose from "mongoose";

export async function GET() {
  await dbConnect();

  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    const result = await Promise.all(
      orders.map(async (order) => {
        const user = await User.findById(order.id_user);

        // Lấy chi tiết sản phẩm
        const productsRaw = await OrderDetail.find({ id_order: order._id }).populate({
          path: "id_product_variant",
          populate: { path: "id_product" },
        });

        // Map dữ liệu, thêm color_code và size
        const products = productsRaw.map((item: any) => ({
          name: item.id_product_variant?.id_product?.name || "Sản phẩm không xác định",
          color: item.color || item.id_product_variant?.color || "N/A",
          hex: item.hex || item.id_product_variant?.colorCode || null,
          size: item.size || item.id_product_variant?.size || "N/A",
          quantity: item.quantity,
          price: item.price,
          images: item.id_product_variant?.id_product?.images || [],
        }));

        const total = products.reduce((sum, p) => sum + (Number(p.price) || 0) * (Number(p.quantity) || 0), 0);
        const discount = Number(order.discount) || 0;
        const shippingFee = Number(order.shipping_fee) || 0;

        return {
          id: order.displayId || order._id.toString().slice(-6).toUpperCase(),
          _id: order._id,
          customerName: user?.username || "Ẩn danh",
          phone: user?.phone || "Không có",
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
          status: order.status,
          paymentMethod: order.paymentMethod || "COD",
          shippingPartner: order.shippingPartner || "GHTK",
          payment_status: order.payment_status || "unpaid",
          shippingFee,
          discount,
          total: total + shippingFee - discount,
          address: order.address || "Chưa có địa chỉ",
          products,
        };
      })
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Lỗi GET đơn hàng:", error);
    return NextResponse.json({ error }, { status: 500 });
  }
}

export async function POST(req: Request) {
  await dbConnect();
  const body = await req.json();

  try {
    const {
      id_user,
      id_voucher,
      shipping_fee,
      products,
      paymentMethod = "COD",
      shipping_type = "road",
      receiver_name,
      receiver_phone,
      note = "",
      address,
      amount
    } = body;

    if (!id_user || !products || products.length === 0) {
      return NextResponse.json({ success: false, message: "Thiếu dữ liệu bắt buộc" }, { status: 400 });
    }

    // Tính tổng tiền sản phẩm
    let sub_total = 0;
    for (const item of products) sub_total += item.price * item.quantity;

    // Tính giảm giá
    let discount = 0;
    let voucherId: mongoose.Types.ObjectId | null = null;
    if (id_voucher) {
      const Voucher = (await import("@/model/voucher")).default;
      const voucher = await Voucher.findById(id_voucher);
      if (voucher) {
        discount = voucher.type === "percent"
          ? Math.floor((voucher.discount_percent / 100) * sub_total)
          : voucher.discount_amount || 0;
        voucherId = new mongoose.Types.ObjectId(id_voucher);
      }
    }

    const total = sub_total + (shipping_fee || 0) - discount;
    if (amount != null && amount !== total) {
      return NextResponse.json({ success: false, message: "Số tiền không khớp" }, { status: 400 });
    }

    // Tạo order
    const order = await Order.create({
      id_user,
      id_voucher: voucherId,
      sub_total,
      shipping_fee,
      discount,
      total,
      paymentMethod,
      shipping_type,
      receiver_name,
      receiver_phone,
      note,
      address,
      status: "pending",
      payment_status: "unpaid",
      shippingPartner: "GHTK",
    });

    // Lưu chi tiết sản phẩm, thêm color, hex, size
await Promise.all(
  products.map((item: any) =>
    OrderDetail.create({
      id_order: order._id,
      id_product_variant: item.id_product_variant,
      quantity: item.quantity,
      price: item.price,
      color: item.color_code || item.variant?.color_code || null,
      hex: item.hex || null,
      size: item.size || null,
    })
  )
);


    // Giảm tồn kho
    await Promise.all(
      products.map(async (item: any) => {
        const ProductVariant = (await import('@/model/variants')).default;
        const variant = await ProductVariant.findById(item.id_product_variant);
        if (variant) {
          variant.stock_quantity = Math.max(variant.stock_quantity - item.quantity, 0);
          variant.sold_quantity = (variant.sold_quantity || 0) + item.quantity;
          await variant.save();
        }
      })
    );

    // Cập nhật voucher nếu có
    if (voucherId) {
      const Voucher = (await import('@/model/voucher')).default;
      const voucher = await Voucher.findById(voucherId);
      if (voucher) {
        voucher.quantity = Math.max((voucher.quantity || 0) - 1, 0);
        voucher.used_count = (voucher.used_count || 0) + 1;
        await voucher.save();
      }
    }

    return NextResponse.json({ success: true, orderId: order._id.toString(), order, sub_total, discount, total });
  } catch (error) {
    console.error("Lỗi tạo đơn hàng:", error);
    return NextResponse.json({ success: false, message: "Lỗi tạo đơn hàng", error }, { status: 500 });
  }
}
