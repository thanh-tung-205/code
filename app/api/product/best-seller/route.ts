export const runtime = 'nodejs';
// File : app/api/product/best-seller/route.ts
import { NextResponse } from "next/server";
import { dbConnect } from '../../../../lib/mongodb';
import Product from '../../../../model/products';
import Variant from "../../../../model/variants";
import { getFeaturedLevel } from "../../../../lib/date-utils"; 

export async function GET() {
    try {
      await dbConnect();
  
      const products = await Product.find({ isActive: true }).lean();
  
      const result = [];
  
      for (const p of products) {
        const variantsRaw = await Variant.find({ id_product: p._id }).lean();
        const variants = variantsRaw.map((v: any) => ({
          sold_quantity: v.sold_quantity ?? 0,
        }));
        const score = getFeaturedLevel(p.viewCount || 0, variants);
        
  
        if (score >= 1) {
          result.push(p);
        }
      }
  
      return NextResponse.json(result, { status: 200 });
    } catch (error: any) {
      console.error("Error fetch featured products:", error);
      return NextResponse.json(
        { message: "Lỗi khi lấy sản phẩm nổi bật" },
        { status: 500 }
      );
    }
  }
  
