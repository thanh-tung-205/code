// import { NextResponse } from "next/server";
// export const runtime = 'nodejs';
// import mongoose from "mongoose";
// import { dbConnect } from "@/lib/mongodb";
// import Wishlist from "@/model/wishlist";
// import { getUserIdFromRequest } from "@/lib/auth-helpers";

// export const dynamic = "force-dynamic";

// export async function POST(_req: Request, context: any) {
//   await dbConnect();

//   const userId = await getUserIdFromRequest();
//   if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

//   const { productId } = (context?.params ?? {}) as { productId: string };
//   if (!productId || !mongoose.isValidObjectId(productId)) {
//     return NextResponse.json({ message: "Invalid product id" }, { status: 400 });
//   }

//   try {
//     await Wishlist.updateOne(
//       { id_user: userId, id_product: productId },
//       { $setOnInsert: { id_user: userId, id_product: productId } },
//       { upsert: true }
//     );
//     return NextResponse.json({ ok: true }, { status: 200 });
//   } catch (err: any) {
//     if (err?.code === 11000) return NextResponse.json({ ok: true }, { status: 200 });
//     return NextResponse.json({ ok: false, error: err?.message ?? "Error" }, { status: 500 });
//   }
// }

// export async function DELETE(_req: Request, context: any) {
//   await dbConnect();

//   const userId = await getUserIdFromRequest();
//   if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

//   const { productId } = (context?.params ?? {}) as { productId: string };
//   if (!productId || !mongoose.isValidObjectId(productId)) {
//     return NextResponse.json({ message: "Invalid product id" }, { status: 400 });
//   }

//   await Wishlist.deleteOne({ id_user: userId, id_product: productId });
//   return NextResponse.json({ ok: true }, { status: 200 });
// }

import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import Wishlist from "@/model/wishlist";
import { getUserIdFromRequest } from "@/lib/auth-helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function validateUserAndProduct(context: any) {
  const userId = await getUserIdFromRequest();
  if (!userId) {
    return { error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }) };
  }

  const { productId } = (context?.params ?? {}) as { productId: string };
  if (!productId || !mongoose.isValidObjectId(productId)) {
    return { error: NextResponse.json({ message: "Invalid product id" }, { status: 400 }) };
  }

  return { userId, productId };
}

// ✅ Add to wishlist
export async function POST(_req: Request, context: any) {
  await dbConnect();

  const { userId, productId, error } = await validateUserAndProduct(context);
  if (error) return error;

  try {
    await Wishlist.updateOne(
      { id_user: userId, id_product: productId },
      { $setOnInsert: { id_user: userId, id_product: productId, createdAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    // Duplicate key -> vẫn coi là thành công
    if (err?.code === 11000) return NextResponse.json({ ok: true });
    console.error("❌ Wishlist POST error:", err);
    return NextResponse.json({ ok: false, error: err?.message ?? "Error" }, { status: 500 });
  }
}

// ✅ Remove from wishlist
export async function DELETE(_req: Request, context: any) {
  await dbConnect();

  const { userId, productId, error } = await validateUserAndProduct(context);
  if (error) return error;

  try {
    await Wishlist.deleteOne({ id_user: userId, id_product: productId });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("❌ Wishlist DELETE error:", err);
    return NextResponse.json({ ok: false, error: err?.message ?? "Error" }, { status: 500 });
  }
}
