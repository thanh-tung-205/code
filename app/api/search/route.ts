// app/api/search/route.ts
import { NextResponse } from "next/server";
export const runtime = 'nodejs';
import { dbConnect } from "@/lib/mongodb";
import Product from "../../../model/products";

// Hàm bỏ dấu tiếng Việt
function normalizeText(str: string) {
    return str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // remove diacritics
      .replace(/đ/g, "d").replace(/Đ/g, "D")
      .toLowerCase();
  }
  
  export async function GET(req: Request) {
    try {
      const { searchParams } = new URL(req.url);
      const q = searchParams.get("q") || "";
      const category = searchParams.get("category") || "";
  
      await dbConnect();
  
      if (!q.trim()) {
        return NextResponse.json([], { status: 200 });
      }
  
      // chuẩn hóa keyword → tách từ
      const words = normalizeText(q).split(" ").filter(Boolean);
  
      // query db
      let query: any = { isActive: true };
      if (category) query.id_category = category;
  
      const products = await Product.find(query)
        .select("name price sale images description id_category")
        .lean();
  
        // lọc thông minh: tất cả từ khóa đều phải xuất hiện trong name
        const filtered = products.filter((p) => {
            const text = normalizeText(p.name);
            return words.every((w) => text.includes(w));
        });
        
    //   // lọc thông minh: tất cả từ khóa đều phải xuất hiện trong name+desc
    //   const filtered = products.filter((p) => {
    //     const text = normalizeText(p.name + " " + (p.description || ""));
    //     return words.every((w) => text.includes(w));
    //   });
  
      return NextResponse.json(filtered.slice(0, 20), { status: 200 });
    } catch (err) {
      console.error("Search API error:", err);
      return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
  }
  