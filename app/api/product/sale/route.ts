// app/api/product/sale/route.ts
import { NextRequest, NextResponse } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { dbConnect } from "@/lib/mongodb";
import Product from "@/model/products";
import "@/model/categories";
import mongoose from "mongoose";

function isValidObjectId(id?: string | null): id is string {
  return !!id && mongoose.Types.ObjectId.isValid(id);
}

export async function GET(req: NextRequest) {
  await dbConnect();

  try {
    const urlObj = new URL(req.url);
    const sp = urlObj.searchParams;

    // ===== Query params (giống /api/product) =====
    const categoryId    = sp.get("categoryId");
    const parentTypeId  = sp.get("parentTypeId");
    const size          = sp.get("size");
    const color         = sp.get("color");
    const brand         = sp.get("brand") ?? undefined;
    const minPrice      = sp.get("minPrice");
    const maxPrice      = sp.get("maxPrice");
    const sortKey       = sp.get("sort"); // priceAsc | priceDesc | newest | saleDesc

    const page          = Math.max(1, Number(sp.get("page") || 1));
    const limit         = Math.min(60, Math.max(1, Number(sp.get("limit") || 12)));
    const skip          = (page - 1) * limit;

    // ===== Base match: bắt buộc đang giảm giá =====
    const baseMatch: Record<string, any> = {
      isActive: { $ne: false },
      sale: { $gt: 0 },
    };
    if (isValidObjectId(categoryId)) baseMatch.id_category = new mongoose.Types.ObjectId(categoryId);
    if (brand) baseMatch.brand = brand;

    // Lưu ý: min/max đang áp dụng lên GIÁ GỐC.
    // Nếu muốn lọc theo giá sau KM, bảo mình đổi sang $expr + effectivePrice.
    if (minPrice || maxPrice) {
      baseMatch.price = {};
      if (minPrice) baseMatch.price.$gte = Number(minPrice);
      if (maxPrice) baseMatch.price.$lte = Number(maxPrice);
    }

    const needJoinCat = isValidObjectId(parentTypeId);
    const needJoinVar = !!size || !!color;

    // ===== Pipeline =====
    const pipeline: any[] = [{ $match: baseMatch }];

    // (A) Join categories để lọc theo cha (CategoryType)
    if (needJoinCat) {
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

    // (B) Join variants khi lọc size/color
    if (needJoinVar) {
      pipeline.push(
        {
          $lookup: {
            from: "variants", // tên collection variants
            localField: "_id",
            foreignField: "id_product",
            as: "vts",
          },
        },
        { $unwind: "$vts" }
      );

      const vtMatch: Record<string, any> = {};
      if (size)  vtMatch["vts.size"]  = size;
if (color) vtMatch["vts.color"] = color;
      if (Object.keys(vtMatch).length > 0) pipeline.push({ $match: vtMatch });

      // Gom về 1 dòng / product
      pipeline.push(
        { $group: { _id: "$_id", doc: { $first: "$$ROOT" } } },
        { $replaceRoot: { newRoot: "$doc" } }
      );
    }

    // (C) Populate-like id_category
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

    // (D) Tính effectivePrice (giá dùng để sort)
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

    // (E) Sort
    const sortSpec: Record<string, 1 | -1> = {};
    if (sortKey === "priceAsc") {
      // giá tăng dần theo giá hiệu lực
      sortSpec.effectivePrice = 1;
    } else if (sortKey === "priceDesc") {
      // giá giảm dần theo giá hiệu lực
      sortSpec.effectivePrice = -1;
    } else if (sortKey === "newest") {
      sortSpec.createdAt = -1;
    } else if (sortKey === "saleDesc") {
      // KM nhiều nhất: sale giảm dần; cùng sale → giá hiệu lực rẻ hơn trước
      sortSpec.sale = -1;
      sortSpec.effectivePrice = 1;
    }
    // mặc định không sort → thứ tự insert/created

    // (F) Facet phân trang + tổng
    pipeline.push({
      $facet: {
        items: [
          ...(Object.keys(sortSpec).length ? [{ $sort: sortSpec }] : []),
          { $skip: skip },
          { $limit: limit },
        ],
        totalCount: [{ $count: "total" }],
      },
    });

    const agg = await Product.aggregate(pipeline);
    const items = agg?.[0]?.items ?? [];
    const total: number = agg?.[0]?.totalCount?.[0]?.total ?? 0;

    return NextResponse.json({
      items,
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err: any) {
    console.error("[/api/product/sale][GET] ERROR:", err?.message, err);
    return NextResponse.json(
      { message: "Lỗi khi lấy sản phẩm sale", error: err?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
