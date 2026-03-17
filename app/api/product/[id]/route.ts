// // app/api/product/[id]/route.ts
// import { NextRequest, NextResponse } from "next/server";
// export const runtime = 'nodejs';
// import { dbConnect } from "@/lib/mongodb";
// import Product from "@/model/products";
// import Variant from "../../../../model/variants"; 
// import "@/model/categories";
// import "@/model/category-type";

// export async function GET(
//   req: NextRequest,
//   { params }: { params: any }
// ) {
//   await dbConnect();

//   try {
//     const { id } = params;
//     const { searchParams } = new URL(req.url);
//     const variantId = searchParams.get("variantId");

//     const updatedProduct = await Product.findByIdAndUpdate(
//       id,
//       { $inc: { viewCount: 1 } },
//       { new: true }
//     ).populate({
//       path: "id_category",
//       populate: { path: "typeId" }
//     });

//     if (!updatedProduct) {
//       return NextResponse.json({ message: "Không tìm thấy sản phẩm" }, { status: 404 });
//     }

//     const variants = await Variant.find({ id_product: id }).lean();

//     // Nếu có variantId thì tìm thêm variant đó
//     let selectedVariant = null;
//     if (variantId) {
//       const found = variants.find((v: any) => v._id.toString() === variantId);
//       if (found) {
//         selectedVariant = {
//           id: found._id,
//           size: found.size,
//           color: found.color,
//           stock: found.stock_quantity,
//           price: found.price
//         };
//       }
//     }

//     return NextResponse.json({
//       ...updatedProduct.toObject(),
//       variants,
//       selectedVariant // luôn trả ra, nếu không có thì null
//     });
//   } catch (err) {
//     return NextResponse.json(
//       { message: "Lỗi khi lấy sản phẩm", error: (err as Error).message },
//       { status: 500 }
//     );
//   }
// }





// // PUT: Cập nhật sản phẩm
// export async function PUT(req: NextRequest) {
//   await dbConnect();

//   const url = new URL(req.url);
//   const id = url.pathname.split("/").pop(); // Lấy ID từ URL cuối cùng

//   try {
//     const update = await req.json();

//     const updatedProduct = await Product.findByIdAndUpdate(
//       id,
//       update,
//       { new: true }
//     );

//     if (!updatedProduct) {
//       return NextResponse.json({ message: "Không tìm thấy sản phẩm" }, { status: 404 });
//     }

//     return NextResponse.json(updatedProduct);
//   } catch (err) {
//     return NextResponse.json(
//       { message: "Lỗi khi cập nhật", error: (err as Error).message },
//       { status: 500 }
//     );
//   }
// }



// lần 2 
// app/api/product/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
export const runtime = 'nodejs';
import { dbConnect } from "@/lib/mongodb";
import Product from "@/model/products";
import Variant from "../../../../model/variants"; 
import "@/model/categories";
import "@/model/category-type";

export async function GET(
  req: NextRequest,
  { params }: { params: any }
) {
  await dbConnect();

  try {
    const { id } = params;
    const { searchParams } = new URL(req.url);
    const variantId = searchParams.get("variantId");

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $inc: { viewCount: 1 } },
      { new: true }
    ).populate({
      path: "id_category",
      populate: { path: "typeId" }
    });

    if (!updatedProduct) {
      return NextResponse.json({ message: "Không tìm thấy sản phẩm" }, { status: 404 });
    }

    const variants = await Variant.find({ id_product: id }).lean();

    // Nếu có variantId thì tìm thêm variant đó
    let selectedVariant = null;
    if (variantId) {
      const found = variants.find((v: any) => v._id.toString() === variantId);
      if (found) {
        selectedVariant = {
          id: found._id,
          size: found.size,
          color: found.color,
          stock: found.stock_quantity,
          price: found.price
        };
      }
    }

    return NextResponse.json({
      ...updatedProduct.toObject(),
      variants,
      selectedVariant // luôn trả ra, nếu không có thì null
    });
  } catch (err) {
    return NextResponse.json(
      { message: "Lỗi khi lấy sản phẩm", error: (err as Error).message },
      { status: 500 }
    );
  }
}





// PUT: Cập nhật sản phẩm
export async function PUT(req: NextRequest) {
  await dbConnect();

  const url = new URL(req.url);
  const id = url.pathname.split("/").pop(); // Lấy ID từ URL cuối cùng

  try {
    const update = await req.json();

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      update,
      { new: true }
    );

    if (!updatedProduct) {
      return NextResponse.json({ message: "Không tìm thấy sản phẩm" }, { status: 404 });
    }

    return NextResponse.json(updatedProduct);
  } catch (err) {
    return NextResponse.json(
      { message: "Lỗi khi cập nhật", error: (err as Error).message },
      { status: 500 }
    );
  }
}
