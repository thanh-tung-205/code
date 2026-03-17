// // app/api/chat/route.ts
// import { NextResponse } from "next/server";
// import mongoose from "mongoose";
// import OpenAI from "openai";
// import Product from "../../../model/products";
// import Variant from "../../../model/variants";

// const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// async function connectDB() {
//   if (mongoose.connection.readyState === 0) {
//     await mongoose.connect(process.env.MONGODB_URI as string);
//   }
// }

// export async function POST(req: Request) {
//   try {
//     const { message } = await req.json();
//     await connectDB();

//     // 1. Gọi OpenAI để phân tích câu hỏi thành JSON theo luật shop
//     const analysis = await client.chat.completions.create({
//       model: "gpt-4o-mini",
//       messages: [
//         {
//           role: "system",
//           content: `Bạn là AI phân tích nhu cầu mua sắm cho shop AURA.
//           Shop có 3 nhóm sản phẩm:
//           - Áo: size chữ (S, M, L, XL)
//           - Quần: size số (28, 29, 30, 31...)
//           - Phụ kiện: có thể có size chữ (S, M, L, XL) hoặc không có size
          
//           Yêu cầu: Trích xuất từ câu hỏi và trả về JSON dạng:
//           {
//             "keyword": "tên sản phẩm",
//             "size": "nếu có",
//             "color": "nếu có"
//           }
//           Chỉ trả JSON, không thêm gì khác.`
//         },
//         { role: "user", content: message }
//       ],
//       response_format: { type: "json_object" }
//     });

//     const parsed = JSON.parse(analysis.choices[0].message?.content || "{}");
//     const keyword = parsed.keyword || "";
//     const size = parsed.size || "";
//     const color = parsed.color || "";

//     // ✅ Check keyword trống
//     if (!keyword || keyword.length < 2) {
//       return NextResponse.json({
//         reply: "Xin lỗi, mình chưa hiểu sản phẩm bạn muốn tìm. Bạn có thể thử lại với tên sản phẩm cụ thể hơn không?",
//         product: null,
//         variant: null,
//         variants: [],
//         otherProducts: []
//       });
//     }
//     // 2. Tìm product chính
//     const product = await Product.findOne({
//       name: { $regex: keyword, $options: "i" },
//       isActive: true
//     });

//     let reply = "Xin lỗi, hiện mình không tìm thấy sản phẩm bạn cần.";
//     let foundVariant = null;
//     let allVariants: any[] = [];

//     if (product) {
//       // lấy tất cả variants cho UI dropdown
//       allVariants = await Variant.find({
//         id_product: product._id,
//         isActive: true
//       });

//       // 3. Nếu có size & color thì tìm variant cụ thể
//       if (size || color) {
//         foundVariant = await Variant.findOne({
//           id_product: product._id,
//           ...(size ? { size: new RegExp(size, "i") } : {}),
//           ...(color ? { color: new RegExp(color, "i") } : {}),
//           isActive: true
//         });

//         if (foundVariant) {
//           reply =
//             foundVariant.stock_quantity > 0
//               ? `Dạ, sản phẩm ${product.name} vẫn còn size ${foundVariant.size} màu ${foundVariant.color}.`
//               : `Rất tiếc, sản phẩm ${product.name} size ${foundVariant.size} màu ${foundVariant.color} đã hết hàng.`;
//         } else {
//           reply = `Hiện tại mình không tìm thấy biến thể size ${size} màu ${color} của ${product.name}.`;
//         }
//       } else {
//         reply = `Đây là sản phẩm mà mình tìm thấy cho từ khóa "${keyword}":`;
//       }
//     }

//     // 4. Lấy thêm sản phẩm khác (otherProducts)
//     const otherProductsRaw = await Product.find({
//       _id: { $ne: product?._id },
//       isActive: true
//     }).limit(3);

//     const otherProducts = await Promise.all(
//       otherProductsRaw.map(async (p) => {
//         const v = await Variant.find({ id_product: p._id, isActive: true });
//         return {
//           id: p._id,
//           name: p.name,
//           price: p.price,
//           image: p.images?.[0] || "/default.jpg",
//           description: p.description,
//           sale: p.sale || 0,
//           variants: v.map((x) => ({
//             id: x._id,
//             size: x.size,
//             color: x.color,
//             stock: x.stock_quantity,
//             price: x.price,
//             sale: x.sale || 0
//           }))
//         };
//       })
//     );

//     return NextResponse.json({
//       reply,
//       product: product
//         ? {
//             id: product._id,
//             name: product.name,
//             price: product.price,
//             image: product.images?.[0] || "/default.jpg",
//             description: product.description,
//             sale: product.sale || 0
//           }
//         : null,
//       variant: foundVariant
//         ? {
//             id: foundVariant._id,
//             size: foundVariant.size,
//             color: foundVariant.color,
//             stock: foundVariant.stock_quantity,
//             price: foundVariant.price,
//             sale: foundVariant.sale || 0
//           }
//         : null,
//       variants: allVariants.map((v) => ({
//         id: v._id,
//         size: v.size,
//         color: v.color,
//         stock: v.stock_quantity,
//         price: v.price,
//         sale: v.sale || 0
//       })),
//       otherProducts
//     });
//   } catch (err) {
//     console.error("Chat API Error:", err);
//     return NextResponse.json(
//       { error: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }



//=============================================CODE TEST===================================================================================== //
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import OpenAI from "openai";
import Product from "../../../model/products";
import Variant from "../../../model/variants";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function connectDB() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI as string);
  }
}

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    await connectDB();

    // 1. Phân tích câu hỏi
    const analysis = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Bạn là AI phân tích nhu cầu mua sắm cho shop AURA.
          Shop có 3 nhóm sản phẩm:
          - Áo: size chữ (S, M, L, XL)
          - Quần: size số (28, 29, 30, 31...)
          - Phụ kiện: có thể có size chữ (S, M, L, XL) hoặc không có size
          
          Yêu cầu: Trích xuất từ câu hỏi và trả về JSON dạng:
          {
            "keyword": "tên sản phẩm",
            "size": "nếu có",
            "color": "nếu có"
          }
          Chỉ trả JSON, không thêm gì khác.`
        },
        { role: "user", content: message }
      ],
      response_format: { type: "json_object" }
    });

    const parsed = JSON.parse(analysis.choices[0].message?.content || "{}");
    const keyword = parsed.keyword?.trim() || "";
    const size = parsed.size || "";
    const color = parsed.color || "";

    // ✅ Nếu keyword trống
    if (!keyword || keyword.length < 2) {
      return NextResponse.json({
        reply:
          "Xin lỗi, mình chưa hiểu sản phẩm bạn muốn tìm. Bạn có thể thử lại với tên sản phẩm cụ thể hơn không?",
        product: null,
        variant: null,
        variants: [],
        otherProducts: []
      });
    }

    // 2. Tìm product chính
    const product = await Product.findOne({
      name: { $regex: keyword, $options: "i" },
      isActive: true
    });

    let reply = "Xin lỗi, hiện mình không tìm thấy sản phẩm bạn cần.";
    let foundVariant: any = null;
    let allVariants: any[] = [];

    if (product) {
      // lấy tất cả variants
      allVariants = await Variant.find({
        id_product: product._id,
        isActive: true
      });

      // 3. Nếu có size & color → tìm variant cụ thể
      if (size || color) {
        foundVariant = await Variant.findOne({
          id_product: product._id,
          ...(size ? { size: new RegExp(size, "i") } : {}),
          ...(color ? { color: new RegExp(color, "i") } : {}),
          isActive: true
        });

        if (foundVariant) {
          const colorText = foundVariant.color?.toLowerCase().startsWith("màu")
            ? foundVariant.color
            : `màu ${foundVariant.color}`;

          reply =
            foundVariant.stock_quantity > 0
              ? `Dạ, sản phẩm ${product.name} vẫn còn size ${foundVariant.size} ${colorText}.`
              : `Rất tiếc, sản phẩm ${product.name} size ${foundVariant.size} ${colorText} đã hết hàng.`;
        } else {
          reply = `Hiện tại mình không tìm thấy biến thể size ${size} màu ${color} của ${product.name}.`;
        }
      } else {
        reply = `Đây là sản phẩm mà mình tìm thấy cho từ khóa "${keyword}":`;
      }
    }

    // 4. Lấy thêm sản phẩm khác (otherProducts)
    const otherProductsRaw = await Product.find({
      _id: { $ne: product?._id },
      isActive: true
    }).limit(3);

    const otherProducts = await Promise.all(
      otherProductsRaw.map(async (p) => {
        const v = await Variant.find({ id_product: p._id, isActive: true });
        return {
          id: p._id,
          name: p.name,
          price: p.price,
          image: p.images?.[0] || "/default.jpg",
          description: p.description,
          sale: p.sale || 0,
          variants: v.map((x) => ({
            id: x._id,
            size: x.size,
            color: x.color,
            stock: x.stock_quantity,
            price: x.price,
            sale: x.sale || 0
          }))
        };
      })
    );

    // ✅ Trả về product luôn kể cả khi có variant
    return NextResponse.json({
      reply,
      product: product
        ? {
            id: product._id,
            name: product.name,
            price: product.price,
            image: product.images?.[0] || "/default.jpg",
            description: product.description,
            sale: product.sale || 0
          }
        : null,
      variant: foundVariant
        ? {
            id: foundVariant._id,
            size: foundVariant.size,
            color: foundVariant.color,
            stock: foundVariant.stock_quantity,
            price: foundVariant.price,
            sale: foundVariant.sale || 0
          }
        : null,
      variants: allVariants.map((v) => ({
        id: v._id,
        size: v.size,
        color: v.color,
        stock: v.stock_quantity,
        price: v.price,
        sale: v.sale || 0
      })),
      otherProducts
    });
  } catch (err) {
    console.error("Chat API Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
