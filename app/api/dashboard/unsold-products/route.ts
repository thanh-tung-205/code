// // app/api/dashboard/unsold-products/route.ts
// export const runtime = 'nodejs';
// import { dbConnect } from "@/lib/mongodb";

// import "@/model/products";
// import Variant from "@/model/variants";
// import { NextResponse } from "next/server";

// export async function GET() {
//   await dbConnect();

//   try {
//     const unsold = await Variant.aggregate([
//       { $match: { sold_quantity: 0 } },
//       {
//         $lookup: {
//           from: "products",
//           localField: "id_product",
//           foreignField: "_id",
//           as: "product",
//         },
//       },
//       { $unwind: "$product" },
//       {
//         $project: {
//           id: "$product._id",
//           name: "$product.name",
//           stock: "$stock_quantity",
//           sold: "$sold_quantity",
//         },
//       },
//       { $group: {
//           _id: "$id",
//           name: { $first: "$name" },
//           stock: { $sum: "$stock" },
//           sold: { $sum: "$sold" },
//         }
//       },
//       { $sort: { stock: -1 } },
//     ]);

//     return NextResponse.json({ products: unsold });
//   } catch (error) {
//     console.error("Lỗi khi lấy sản phẩm bán chậm:", error);
//     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
//   }
// }

// File: app/api/dashboard/unsold-products/route.ts
// File: app/api/dashboard/unsold-products/route.ts
export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import "@/model/variants";
import Product from "@/model/products";
import "@/model/order";
import "@/model/order-detail";

export async function GET(req: Request) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const month = parseInt(searchParams.get("month") || `${new Date().getMonth() + 1}`);
  const year = parseInt(searchParams.get("year") || `${new Date().getFullYear()}`);

  const startDate = new Date(year, month - 1, 1, 0, 0, 0);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  try {
    const unsold = await Product.aggregate([
      // lấy toàn bộ product
      {
        $lookup: {
          from: "variants",
          localField: "_id",
          foreignField: "id_product",
          as: "variants",
        },
      },

      // gom stock
      {
        $addFields: {
          totalStock: { $sum: "$variants.stock_quantity" },
          variantIds: "$variants._id",
        },
      },

      // join sang orderdetail trong tháng
      {
        $lookup: {
          from: "orderdetails",
          let: { variantIds: "$variantIds" },
          pipeline: [
            {
              $lookup: {
                from: "orders",
                localField: "id_order",
                foreignField: "_id",
                as: "order",
              },
            },
            { $unwind: "$order" },
            {
              $match: {
                "order.status": "delivered",
                "order.createdAt": { $gte: startDate, $lte: endDate },
              },
            },
            { $match: { $expr: { $in: ["$id_product_variant", "$$variantIds"] } } },
          ],
          as: "sales",
        },
      },

      // tính tổng sold
      {
        $addFields: {
          sold: { $sum: "$sales.quantity" },
        },
      },

      {
        $project: {
          _id: 1,
          name: 1,
          stock: "$totalStock",
          sold: { $ifNull: ["$sold", 0] },
        },
      },

      { $sort: { sold: 1 } }, // ít bán nhất lên trước
      { $limit: 15 },
    ]);

    return NextResponse.json({ products: unsold });
  } catch (error) {
    console.error("Lỗi khi lấy sản phẩm bán chậm:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
