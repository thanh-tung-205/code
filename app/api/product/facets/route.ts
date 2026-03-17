// app/api/product/facets/route.ts
import { NextRequest, NextResponse } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { dbConnect } from "@/lib/mongodb";
import Product from "@/model/products";
import Variant from "@/model/variants";
import mongoose from "mongoose";

export async function GET(req: NextRequest) {
  await dbConnect();

  try {
    const urlObj: URL = new URL(req.url);
    const searchParams: URLSearchParams = urlObj.searchParams;
    const categoryId: string | null   = searchParams.get("categoryId");
    const parentTypeId: string | null = searchParams.get("parentTypeId");

    const prodMatch: any = { isActive: { $ne: false } };

    // Ưu tiên categoryId (cụ thể hơn)
    if (categoryId) {
      prodMatch.id_category = new mongoose.Types.ObjectId(categoryId);
    }

    let productIds: mongoose.Types.ObjectId[] | undefined;

    if (categoryId) {
      const prods = await Product.find(prodMatch).select("_id");
      productIds = prods.map((p) => p._id as mongoose.Types.ObjectId);
    } else if (parentTypeId) {
      const prods = await Product.aggregate([
        { $match: prodMatch },
        {
          $lookup: {
            from: "categories",
            localField: "id_category",
            foreignField: "_id",
            as: "cat",
          },
        },
        { $unwind: "$cat" },
        { $match: { "cat.typeId": new mongoose.Types.ObjectId(parentTypeId) } },
        { $project: { _id: 1 } },
      ]);
      productIds = prods.map((p: any) => p._id as mongoose.Types.ObjectId);
    }

    const variantMatch: any = {};
    if (productIds && productIds.length) {
      variantMatch.id_product = { $in: productIds };
    }

    const sizesRaw: any[]  = await Variant.distinct("size", variantMatch);
    const colorsRaw: any[] = await Variant.distinct("color", variantMatch);

    const sizes: string[] = (sizesRaw || [])
      .filter(Boolean)
      .map((s: any) => String(s).trim())
      .filter((s: string) => s.length > 0)
      .sort((a: string, b: string) => a.localeCompare(b, "vi"));

    const colors: string[] = (colorsRaw || [])
      .filter(Boolean)
      .map((c: any) => String(c).trim())
      .filter((c: string) => c.length > 0)
      .sort((a: string, b: string) => a.localeCompare(b, "vi"));

    return NextResponse.json({
      sizes: Array.from(new Set(sizes)),
      colors: Array.from(new Set(colors)),
    });
  } catch (err) {
    console.error("[/api/product/facets] ERROR:", (err as any)?.message, err);
    return NextResponse.json(
      { message: "Lỗi khi lấy facets", error: (err as Error).message },
      { status: 500 }
    );
  }
}
