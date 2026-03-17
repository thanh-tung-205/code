import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Wishlist from "@/model/wishlist";
import "@/model/products";
import { getUserIdFromRequest } from "@/lib/auth-helpers";

export async function GET() {
  await dbConnect();

  const userId = await getUserIdFromRequest();
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const data = await Wishlist.find({ id_user: userId })
    .populate({ path: "id_product", select: "_id name price images slug sale" })
    .lean();

  return NextResponse.json({
    ids: data.map((i: any) => String(i.id_product?._id || i.id_product)),
    items: data,
  });
}
