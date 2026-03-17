
// app/api/product/route.ts
// import { NextRequest, NextResponse } from "next/server";
// export const runtime = 'nodejs';
// import { dbConnect } from "@/lib/mongodb";
// import Product from "@/model/products";
// import "@/model/categories";

// // GET: Lấy tất cả sản phẩm, có populate danh mục
// export async function GET() {
//   await dbConnect();

//   try {
//     const products = await Product.find().populate("id_category");
//     return NextResponse.json(products);
//   } catch (err) {
//     return NextResponse.json(
//       { message: "Lỗi khi lấy sản phẩm", error: (err as Error).message },
//       { status: 500 }
//     );
//   }
// }

// // POST: Tạo sản phẩm mới
// export async function POST(req: NextRequest) {
//   await dbConnect();

//   try {
//       // Sau khi lấy body:
//       const body = await req.json();

//       // 👉 Nếu bạn có truyền kèm id (để phân biệt create / edit)
//       const isEditing = !!body._id;

//       // ⚠️ Kiểm tra tên trùng CHỈ KHI tạo mới
//       if (!isEditing) {
//         const existing = await Product.findOne({
//           name: { $regex: `^${body.name}$`, $options: "i" },
//         });

//         if (existing) {
//           return NextResponse.json(
//             { message: "Tên sản phẩm đã tồn tại" },
//             { status: 409 }
//           );
//         }
//       }


//     // Chuẩn hoá ảnh
//     if (!Array.isArray(body.images)) {
//       body.images = typeof body.images === "string" ? [body.images] : [];
//     }

//     const newProduct = await Product.create({
//       name: body.name,
//       id_category: body.id_category,
//       images: body.images,
//       // image: body.images[0] || "",
//       price: Number(body.price),
//       sale: Number(body.sale || 0),
//       product_hot: Number(body.product_hot || 0),
//       product_new: body.product_new === 1 ? 1 : 0,
//       isActive: body.isActive !== false,
//       description: body.description || "",
//     });

//     return NextResponse.json(newProduct, { status: 201 });
//   } catch (err) {
//     return NextResponse.json(
//       { message: "Lỗi khi tạo sản phẩm", error: (err as Error).message },
//       { status: 500 }
//     );
//   }
// }


// ==================lần 2 là code fe chạy đc =======================================================================
// app/api/product/route.ts
// import { NextRequest, NextResponse } from "next/server";
// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// import { dbConnect } from "@/lib/mongodb";
// import Product from "@/model/products";
// import "@/model/categories";
// import mongoose from "mongoose";

// export async function GET(req: NextRequest) {
//   await dbConnect();

//   try {
//     const urlObj: URL = new URL(req.url);
//     const searchParams: URLSearchParams = urlObj.searchParams;

//     const categoryId: string | null   = searchParams.get("categoryId");
//     const parentTypeId: string | null = searchParams.get("parentTypeId");
//     const size: string | null         = searchParams.get("size");
//     const color: string | null        = searchParams.get("color");
//     const brand: string | null        = (searchParams.get("brand") ?? undefined) as any;
//     const minPrice: string | null     = searchParams.get("minPrice");
//     const maxPrice: string | null     = searchParams.get("maxPrice");
//     const sortKey: string | null      = searchParams.get("sort");  // priceAsc | priceDesc | newest
//     const page: number                = Math.max(1, Number(searchParams.get("page") || 1));
//     const limit: number               = Math.min(60, Math.max(1, Number(searchParams.get("limit") || 12)));
//     const skip: number                = (page - 1) * limit;

//     // console.log("[/api/product] params:", Object.fromEntries(searchParams.entries()));

//     const noRealFilter: boolean =
//       !categoryId && !parentTypeId && !size && !color &&
//       !minPrice && !maxPrice && !sortKey && !brand;

//     if (noRealFilter) {
//       const products = await Product.find().populate("id_category");
//       return NextResponse.json(products);
//     }

//     const baseMatch: any = { isActive: { $ne: false } };
//     if (categoryId) baseMatch.id_category = new mongoose.Types.ObjectId(categoryId);
//     if (brand) baseMatch.brand = brand;

//     if (minPrice || maxPrice) {
//       baseMatch.price = {};
//       if (minPrice) baseMatch.price.$gte = Number(minPrice);
//       if (maxPrice) baseMatch.price.$lte = Number(maxPrice);
//     }

//     const sort: Record<string, 1 | -1> = {};
//     if (sortKey === "priceAsc") sort.price = 1;
//     else if (sortKey === "priceDesc") sort.price = -1;
//     else if (sortKey === "newest") sort.createdAt = -1;

//     const needJoinCat: boolean = !!parentTypeId;
//     const needJoinVar: boolean = !!size || !!color;

//     const pipeline: any[] = [{ $match: baseMatch }];

//     // (A) join categories theo parentTypeId
//     if (needJoinCat) {
//       pipeline.push(
//         {
//           $lookup: {
//             from: "categories",
//             localField: "id_category",
//             foreignField: "_id",
//             as: "cat",
//           },
//         },
//         { $unwind: "$cat" },
//         { $match: { "cat.typeId": new mongoose.Types.ObjectId(parentTypeId as string) } }
//       );
//     }

//     // (B) join variants nếu lọc size/color
//     if (needJoinVar) {
//       pipeline.push(
//         {
// $lookup: {
//             from: "variants",              // ĐÚNG tên collection
//             localField: "_id",
//             foreignField: "id_product",
//             as: "vts",
//           },
//         },
//         { $unwind: "$vts" }
//       );

//       const vtMatch: any = {};
//       if (size)  vtMatch["vts.size"]  = size;
//       if (color) vtMatch["vts.color"] = color;
//       pipeline.push({ $match: vtMatch });

//       // Gom lại theo sản phẩm
//       pipeline.push(
//         { $group: { _id: "$_id", doc: { $first: "$$ROOT" } } },
//         { $replaceRoot: { newRoot: "$doc" } }
//       );
//     }

//     // (C) populate-like id_category (KHÔNG làm rơi dòng)
//     pipeline.push(
//       {
//         $lookup: {
//           from: "categories",
//           localField: "id_category",
//           foreignField: "_id",
//           as: "id_category",
//         },
//       },
//       { $unwind: { path: "$id_category", preserveNullAndEmptyArrays: true } }
//     );

//     // (D) facet cho total + items
//     const facetPipeline: any[] = [
//       ...pipeline,
//       {
//         $facet: {
//           items: [
//             ...(Object.keys(sort).length ? [{ $sort: sort }] : []),
//             { $skip: skip },
//             { $limit: limit },
//           ],
//           totalCount: [{ $count: "total" }],
//         },
//       },
//     ];

//     const result: any[] = await Product.aggregate(facetPipeline);
//     const items: any[] = result?.[0]?.items ?? [];
//     const total: number = result?.[0]?.totalCount?.[0]?.total ?? 0;

//     // console.log("[/api/product] result:", { total, items: items.length });

//     return NextResponse.json({
//       items,
//       total,
//       page,
//       limit,
//       pages: Math.max(1, Math.ceil(total / limit)),
//     });
//   } catch (err) {
//     console.error("[/api/product] ERROR:", (err as any)?.message, err);
//     return NextResponse.json(
//       { message: "Lỗi khi lấy sản phẩm", error: (err as Error).message },
//       { status: 500 }
//     );
//   }
// }



// === lần 3  ======================================================================= =======================================================================

// // app/api/product/route.ts
// import { NextRequest, NextResponse } from "next/server";
// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// import { dbConnect } from "@/lib/mongodb";
// import Product from "@/model/products";
// import "@/model/categories";
// import mongoose from "mongoose";

// // ======================= GET =======================
// export async function GET(req: NextRequest) {
//   await dbConnect();

//   try {
//     const urlObj: URL = new URL(req.url);
//     const searchParams: URLSearchParams = urlObj.searchParams;

//     const categoryId: string | null   = searchParams.get("categoryId");
//     const parentTypeId: string | null = searchParams.get("parentTypeId");
//     const size: string | null         = searchParams.get("size");
//     const color: string | null        = searchParams.get("color");
//     const brand: string | null        = (searchParams.get("brand") ?? undefined) as any;
//     const minPrice: string | null     = searchParams.get("minPrice");
//     const maxPrice: string | null     = searchParams.get("maxPrice");
//     const sortKey: string | null      = searchParams.get("sort");  // priceAsc | priceDesc | newest | saleDesc
//     const pageParam: string | null    = searchParams.get("page");
//     const limitParam: string | null   = searchParams.get("limit");
//     const onlySaleParam: string | null = searchParams.get("onlySale");

//     const hasUserFilters: boolean =
//       !!(categoryId || parentTypeId || size || color || brand || minPrice || maxPrice || sortKey || pageParam || limitParam || onlySaleParam);

//     // ---------- ADMIN: không có filter gì -> trả full + populate ----------
//     if (!hasUserFilters) {
//       const products = await Product.find().populate("id_category");
//       return NextResponse.json(products);
//     }

//     // ---------- USER: có filter/pagination ----------
//     const page: number  = Math.max(1, Number(pageParam || 1));
//     const limit: number = Math.min(60, Math.max(1, Number(limitParam || 12)));
//     const skip: number  = (page - 1) * limit;

//     const baseMatch: Record<string, any> = { isActive: { $ne: false } };

//     if (categoryId) baseMatch.id_category = new mongoose.Types.ObjectId(categoryId);
//     if (brand) baseMatch.brand = brand;

//     // onlySale=true -> chỉ lấy SP đang có sale > 0
//     const onlySale: boolean = String(onlySaleParam).toLowerCase() === "true";
//     if (onlySale) {
//       baseMatch.sale = { $gt: 0 };
//     }

//     if (minPrice || maxPrice) {
//       // Lưu ý: đây là filter theo GIÁ GỐC. Nếu bạn muốn filter theo giá sau KM, cần chuyển sang $expr với effectivePrice.
//       baseMatch.price = {};
//       if (minPrice) baseMatch.price.$gte = Number(minPrice);
//       if (maxPrice) baseMatch.price.$lte = Number(maxPrice);
//     }

//     const needJoinCat: boolean = !!parentTypeId;
//     const needJoinVar: boolean = !!size || !!color;

//     const pipeline: any[] = [{ $match: baseMatch }];

//     // (A) Lọc theo parentTypeId (join categories)
//     if (needJoinCat) {
// pipeline.push(
//         {
//           $lookup: {
//             from: "categories",
//             localField: "id_category",
//             foreignField: "_id",
//             as: "cat",
//           },
//         },
//         { $unwind: "$cat" },
//         { $match: { "cat.typeId": new mongoose.Types.ObjectId(parentTypeId as string) } }
//       );
//     }

//     // (B) Lọc theo variants (size/color)
//     if (needJoinVar) {
//       pipeline.push(
//         {
//           $lookup: {
//             from: "variants",
//             localField: "_id",
//             foreignField: "id_product",
//             as: "vts",
//           },
//         },
//         { $unwind: "$vts" }
//       );

//       const vtMatch: any = {};
//       if (size)  vtMatch["vts.size"]  = size;
//       if (color) vtMatch["vts.color"] = color;
//       pipeline.push({ $match: vtMatch });

//       // Gộp lại theo product
//       pipeline.push(
//         { $group: { _id: "$_id", doc: { $first: "$$ROOT" } } },
//         { $replaceRoot: { newRoot: "$doc" } }
//       );
//     }

//     // (C) populate-like id_category
//     pipeline.push(
//       {
//         $lookup: {
//           from: "categories",
//           localField: "id_category",
//           foreignField: "_id",
//           as: "id_category",
//         },
//       },
//       { $unwind: { path: "$id_category", preserveNullAndEmptyArrays: true } }
//     );

//     // (D) Tính giá hiệu lực để sort (giá sau KM nếu có)
//     pipeline.push({
//       $addFields: {
//         effectivePrice: {
//           $cond: [
//             { $gt: ["$sale", 0] },
//             {
//               $round: [
//                 {
//                   $divide: [
//                     { $multiply: ["$price", { $subtract: [100, "$sale"] }] },
//                     100
//                   ]
//                 },
//                 0
//               ]
//             },
//             { $round: ["$price", 0] }
//           ]
//         }
//       }
//     });

//     // (E) sortSpec
//     const sortSpec: Record<string, 1 | -1> = {};
//     if (sortKey === "priceAsc") {
//       sortSpec.effectivePrice = 1;
//     } else if (sortKey === "priceDesc") {
//       sortSpec.effectivePrice = -1;
//     } else if (sortKey === "newest") {
//       sortSpec.createdAt = -1;
//     } else if (sortKey === "saleDesc") {
//       // Khuyến mãi nhiều nhất → sale giảm dần; cùng sale thì ưu tiên giá sau KM rẻ hơn
//       sortSpec.sale = -1;
//       sortSpec.effectivePrice = 1;
//     }

//     // (F) facet: items + totalCount
//     const facetPipeline: any[] = [
//       ...pipeline,
//       {
//         $facet: {
//           items: [
//             ...(Object.keys(sortSpec).length ? [{ $sort: sortSpec }] : []),
//             { $skip: skip },
//             { $limit: limit },
//           ],
//           totalCount: [{ $count: "total" }],
//         },
//       },
//     ];

//     const result: any[] = await Product.aggregate(facetPipeline);
//     const items: any[]  = result?.[0]?.items ?? [];
//     const total: number = result?.[0]?.totalCount?.[0]?.total ?? 0;

//     return NextResponse.json({
//       items,
//       total,
//       page,
//       limit,
// pages: Math.max(1, Math.ceil(total / limit)),
//     });
//   } catch (err) {
//     console.error("[/api/product][GET] ERROR:", (err as any)?.message, err);
//     return NextResponse.json(
//       { message: "Lỗi khi lấy sản phẩm", error: (err as Error).message },
//       { status: 500 }
//     );
//   }
// }



// app/api/product/route.ts
import { NextRequest, NextResponse } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { dbConnect } from "@/lib/mongodb";
import Product from "@/model/products";
import "@/model/categories";
import mongoose from "mongoose";

// ======================= GET =======================
export async function GET(req: NextRequest) {
  await dbConnect();

  try {
    const urlObj: URL = new URL(req.url);
    const searchParams: URLSearchParams = urlObj.searchParams;

    const categoryId: string | null   = searchParams.get("categoryId");
    const parentTypeId: string | null = searchParams.get("parentTypeId");
    const size: string | null         = searchParams.get("size");
    const color: string | null        = searchParams.get("color");
    const brand: string | null        = (searchParams.get("brand") ?? undefined) as any;
    const minPrice: string | null     = searchParams.get("minPrice");
    const maxPrice: string | null     = searchParams.get("maxPrice");
    const sortKey: string | null      = searchParams.get("sort");  // priceAsc | priceDesc | newest | saleDesc
    const pageParam: string | null    = searchParams.get("page");
    const limitParam: string | null   = searchParams.get("limit");
    const onlySaleParam: string | null = searchParams.get("onlySale");

    const hasUserFilters: boolean =
      !!(categoryId || parentTypeId || size || color || brand || minPrice || maxPrice || sortKey || pageParam || limitParam || onlySaleParam);

    // ---------- ADMIN: không có filter gì -> trả full + populate ----------
    if (!hasUserFilters) {
      const products = await Product.find().populate("id_category");
      return NextResponse.json(products);
    }

    // ---------- USER: có filter/pagination ----------
    const page: number  = Math.max(1, Number(pageParam || 1));
    const limit: number = Math.min(60, Math.max(1, Number(limitParam || 12)));
    const skip: number  = (page - 1) * limit;

    const baseMatch: Record<string, any> = { isActive: { $ne: false } };

    if (brand) baseMatch.brand = brand;

    // onlySale=true -> chỉ lấy SP đang có sale > 0
    const onlySale: boolean = String(onlySaleParam).toLowerCase() === "true";
    if (onlySale) {
      baseMatch.sale = { $gt: 0 };
    }

    if (minPrice || maxPrice) {
      baseMatch.price = {};
      if (minPrice) baseMatch.price.$gte = Number(minPrice);
      if (maxPrice) baseMatch.price.$lte = Number(maxPrice);
    }

    const needJoinVar: boolean = !!size || !!color;
    const pipeline: any[] = [{ $match: baseMatch }];

    // (A) Lọc theo parentTypeId (join categories)
    if (parentTypeId) {
      pipeline.push(
        {
          $lookup: {
            from: "categories",
            localField: "id_category",
            foreignField: "_id",
            as: "cat",
          },
        },
        { $unwind: "$cat" },
        { $match: { "cat.typeId": new mongoose.Types.ObjectId(parentTypeId as string) } }
      );
    }

    // (A2) Lọc theo categoryId (join categories để chắc chắn filter đúng)
    if (categoryId) {
      pipeline.push(
        {
          $lookup: {
            from: "categories",
            localField: "id_category",
            foreignField: "_id",
            as: "cat",
          },
        },
        { $unwind: "$cat" },
        { $match: { "cat._id": new mongoose.Types.ObjectId(categoryId as string) } }
      );
    }

    // (B) Lọc theo variants (size/color)
    if (needJoinVar) {
      pipeline.push(
        {
          $lookup: {
            from: "variants",
            localField: "_id",
            foreignField: "id_product",
            as: "vts",
          },
        },
        { $unwind: "$vts" }
      );

      const vtMatch: any = {};
      if (size)  vtMatch["vts.size"]  = size;
      if (color) vtMatch["vts.color"] = color;
      pipeline.push({ $match: vtMatch });

      pipeline.push(
        { $group: { _id: "$_id", doc: { $first: "$$ROOT" } } },
        { $replaceRoot: { newRoot: "$doc" } }
      );
    }

    // (C) populate-like id_category (đặt tên khác để không đè baseMatch)
    pipeline.push(
      {
        $lookup: {
          from: "categories",
          localField: "id_category",
          foreignField: "_id",
          as: "id_category",
        },
      },
      { $unwind: { path: "$id_category", preserveNullAndEmptyArrays: true } }
    );

    // (D) Tính giá hiệu lực để sort (giá sau KM nếu có)
    pipeline.push({
      $addFields: {
        effectivePrice: {
          $cond: [
            { $gt: ["$sale", 0] },
            {
              $round: [
                {
                  $divide: [
                    { $multiply: ["$price", { $subtract: [100, "$sale"] }] },
                    100
                  ]
                },
                0
              ]
            },
            { $round: ["$price", 0] }
          ]
        }
      }
    });

    // (E) sortSpec
    const sortSpec: Record<string, 1 | -1> = {};
    if (sortKey === "priceAsc") {
      sortSpec.effectivePrice = 1;
    } else if (sortKey === "priceDesc") {
      sortSpec.effectivePrice = -1;
    } else if (sortKey === "newest") {
      sortSpec.createdAt = -1;
    } else if (sortKey === "saleDesc") {
      sortSpec.sale = -1;
      sortSpec.effectivePrice = 1;
    }

    // (F) facet: items + totalCount
    const facetPipeline: any[] = [
      ...pipeline,
      {
        $facet: {
          items: [
            ...(Object.keys(sortSpec).length ? [{ $sort: sortSpec }] : []),
            { $skip: skip },
            { $limit: limit },
          ],
          totalCount: [{ $count: "total" }],
        },
      },
    ];

    const result: any[] = await Product.aggregate(facetPipeline);
    const items: any[]  = result?.[0]?.items ?? [];
    const total: number = result?.[0]?.totalCount?.[0]?.total ?? 0;

    return NextResponse.json({
      items,
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    console.error("[/api/product][GET] ERROR:", (err as any)?.message, err);
    return NextResponse.json(
      { message: "Lỗi khi lấy sản phẩm", error: (err as Error).message },
      { status: 500 }
    );
  }
}
