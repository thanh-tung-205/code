// export const runtime = 'nodejs';
// import { dbConnect } from "@/lib/mongodb";
// import User from "@/model/user";
// import { NextRequest, NextResponse } from "next/server";

// // GET: Lấy danh sách địa chỉ
// export async function GET(request: NextRequest) {
//   try {
//     await dbConnect();

//     const { searchParams } = new URL(request.url);
//     const userId = searchParams.get("userId");

//     if (!userId) {
//       return NextResponse.json({ success: false, message: "Thiếu userId" }, { status: 400 });
//     }

//     const user = await User.findById(userId).select('address');
//     if (!user) {
//       return NextResponse.json({ success: false, message: "Không tìm thấy người dùng" }, { status: 404 });
//     }

//     // Ensure user.address exists and is an array
//     const userAddresses = user.address || [];
    
//     const addresses = userAddresses.map((addr: any) => ({
//       _id: addr._id ? addr._id.toString() : '',
//       fullName: addr.fullName || '',
//       phone: addr.phone || '',
//       province: addr.province || '',
//       district: addr.district || '',
//       ward: addr.ward || '',
//       street: addr.street || '',
//       isDefault: addr.isDefault || false
//     }));

//     return NextResponse.json({ success: true, addresses }, { status: 200 });
//   } catch (error: any) {
//     console.error("GET Address Error:", error);
//     return NextResponse.json({ success: false, message: `Lỗi: ${error.message}` }, { status: 500 });
//   }
// }

// // POST: Thêm địa chỉ mới
// export async function POST(request: NextRequest) {
//   try {
//     await dbConnect();

//     const { searchParams } = new URL(request.url);
//     const userId = searchParams.get("userId");

//     if (!userId) {
//       return NextResponse.json({ success: false, message: "Thiếu userId" }, { status: 400 });
//     }

//     const body = await request.json();
//     const { fullName, phone, province, district, ward, street, isDefault } = body;

//     console.log("Received data:", { fullName, phone, province, district, ward, street, isDefault });

//     // Kiểm tra thông tin bắt buộc
//     if (!fullName?.trim() || !phone?.trim() || !province?.trim() || !ward?.trim() || !street?.trim()) {
//       const missing = [
//         !fullName?.trim() && "họ tên",
//         !phone?.trim() && "điện thoại", 
//         !province?.trim() && "tỉnh/thành",
//         !ward?.trim() && "phường/xã",
//         !street?.trim() && "địa chỉ cụ thể"
//       ].filter(Boolean);
      
//       return NextResponse.json({ 
//         success: false, 
//         message: "Vui lòng điền đầy đủ thông tin địa chỉ (thiếu: " + missing.join(", ") + ")"
//       }, { status: 400 });
//     }

//     // Validate phone number
//     if (!/^[0-9+\-\s()]{10,15}$/.test(phone.replace(/\s/g, ''))) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Số điện thoại không hợp lệ"
//       }, { status: 400 });
//     }

//     // Create new address object
//     const newAddress = {
//       fullName: fullName.trim(),
//       phone: phone.trim(),
//       province: province.trim(),
//       district: district?.trim() || '',
//       ward: ward.trim(),
//       street: street.trim(),
//       isDefault: Boolean(isDefault)
//     };

//     // If this is set as default or if it's the first address, unset other defaults
//     let updateQuery: any = {};
    
//     if (isDefault) {
//       // First, unset all other default addresses
//       await User.updateOne(
//         { _id: userId },
//         { $set: { "address.$[].isDefault": false } }
//       );
//     } else {
//       // Check if user has no addresses yet - if so, make this the default
//       const existingUser = await User.findById(userId).select('address');
//       if (!existingUser?.address || existingUser.address.length === 0) {
//         newAddress.isDefault = true;
//       }
//     }

//     // Add the new address
//     const result = await User.updateOne(
//       { _id: userId },
//       { $push: { address: newAddress } }
//     );

//     if (result.matchedCount === 0) {
//       return NextResponse.json({ success: false, message: "Không tìm thấy người dùng" }, { status: 404 });
//     }

//     // Get the newly added address
//     const updatedUser = await User.findById(userId).select('address');
//     const createdAddress = updatedUser?.address[updatedUser.address.length - 1];

//     if (!createdAddress) {
//       return NextResponse.json({ success: false, message: "Lỗi khi tạo địa chỉ" }, { status: 500 });
//     }

//     return NextResponse.json({ 
//       success: true, 
//       message: "Thêm địa chỉ thành công", 
//       address: {
//         _id: createdAddress._id.toString(),
//         fullName: createdAddress.fullName,
//         phone: createdAddress.phone,
//         province: createdAddress.province,
//         district: createdAddress.district,
//         ward: createdAddress.ward,
//         street: createdAddress.street,
//         fullAddress: `${createdAddress.street}, ${createdAddress.ward}${createdAddress.district ? ', ' + createdAddress.district : ''}, ${createdAddress.province}`,
//         isDefault: createdAddress.isDefault
//       }
//     }, { status: 201 });

//   } catch (error: any) {
//     console.error("POST Address Error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: `Lỗi server: ${error.message}` 
//     }, { status: 500 });
//   }
// }

// // PUT: Cập nhật địa chỉ
// export async function PUT(request: NextRequest) {
//   try {
//     await dbConnect();

//     const { searchParams } = new URL(request.url);
//     const userId = searchParams.get("userId");

//     if (!userId) {
//       return NextResponse.json({ success: false, message: "Thiếu userId" }, { status: 400 });
//     }

//     const body = await request.json();
//     const { addressId, fullName, phone, province, district, ward, street, isDefault } = body;

//     console.log("Update data:", { addressId, fullName, phone, province, district, ward, street, isDefault });

//     // Kiểm tra thông tin bắt buộc
//     if (!addressId) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Thiếu addressId" 
//       }, { status: 400 });
//     }

//     if (!fullName?.trim() || !phone?.trim() || !province?.trim() || !ward?.trim() || !street?.trim()) {
//       const missing = [
//         !fullName?.trim() && "họ tên",
//         !phone?.trim() && "điện thoại", 
//         !province?.trim() && "tỉnh/thành",
//         !ward?.trim() && "phường/xã",
//         !street?.trim() && "địa chỉ cụ thể"
//       ].filter(Boolean);
      
//       return NextResponse.json({ 
//         success: false, 
//         message: "Vui lòng điền đầy đủ thông tin địa chỉ (thiếu: " + missing.join(", ") + ")"
//       }, { status: 400 });
//     }

//     // Validate phone number
//     if (!/^[0-9+\-\s()]{10,15}$/.test(phone.replace(/\s/g, ''))) {
//       return NextResponse.json({ 
//         success: false, 
//         message: "Số điện thoại không hợp lệ"
//       }, { status: 400 });
//     }

//     // Check if user and address exist
//     const user = await User.findOne(
//       { _id: userId, "address._id": addressId },
//       { address: 1 }
//     );

//     if (!user) {
//       return NextResponse.json({ success: false, message: "Không tìm thấy người dùng hoặc địa chỉ" }, { status: 404 });
//     }

//     // If setting as default, unset other defaults first
//     if (isDefault) {
//       await User.updateOne(
//         { _id: userId },
//         { $set: { "address.$[].isDefault": false } }
//       );
//     }

//     // Update the specific address
//     const updateResult = await User.updateOne(
//       { _id: userId, "address._id": addressId },
//       {
//         $set: {
//           "address.$.fullName": fullName.trim(),
//           "address.$.phone": phone.trim(),
//           "address.$.province": province.trim(),
//           "address.$.district": district?.trim() || '',
//           "address.$.ward": ward.trim(),
//           "address.$.street": street.trim(),
//           "address.$.isDefault": Boolean(isDefault)
//         }
//       }
//     );

//     if (updateResult.matchedCount === 0) {
//       return NextResponse.json({ success: false, message: "Không tìm thấy địa chỉ để cập nhật" }, { status: 404 });
//     }

//     // Get the updated address
//     const updatedUser = await User.findById(userId).select('address');
//     const updatedAddress = updatedUser?.address.find((addr: any) => addr._id.toString() === addressId);

//     if (!updatedAddress) {
//       return NextResponse.json({ success: false, message: "Lỗi khi lấy địa chỉ đã cập nhật" }, { status: 500 });
//     }

//     return NextResponse.json({ 
//       success: true, 
//       message: "Cập nhật địa chỉ thành công",
//       address: {
//         _id: updatedAddress._id.toString(),
//         fullName: updatedAddress.fullName,
//         phone: updatedAddress.phone,
//         province: updatedAddress.province,
//         district: updatedAddress.district,
//         ward: updatedAddress.ward,
//         street: updatedAddress.street,
//         fullAddress: `${updatedAddress.street}, ${updatedAddress.ward}${updatedAddress.district ? ', ' + updatedAddress.district : ''}, ${updatedAddress.province}`,
//         isDefault: updatedAddress.isDefault
//       }
//     }, { status: 200 });

//   } catch (error: any) {
//     console.error("PUT Address Error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: `Lỗi server: ${error.message}` 
//     }, { status: 500 });
//   }
// }

// // DELETE: Xóa địa chỉ
// export async function DELETE(request: NextRequest) {
//   try {
//     await dbConnect();

//     const { searchParams } = new URL(request.url);
//     const userId = searchParams.get("userId");

//     if (!userId) {
//       return NextResponse.json({ success: false, message: "Thiếu userId" }, { status: 400 });
//     }

//     const body = await request.json();
//     const { addressId } = body;

//     if (!addressId) {
//       return NextResponse.json({ success: false, message: "Thiếu addressId" }, { status: 400 });
//     }

//     // Check if the address to be deleted is the default one
//     const user = await User.findOne(
//       { _id: userId, "address._id": addressId },
//       { address: 1 }
//     );

//     if (!user) {
//       return NextResponse.json({ success: false, message: "Không tìm thấy người dùng hoặc địa chỉ" }, { status: 404 });
//     }

//     const addressToDelete = user.address.find((addr: any) => addr._id.toString() === addressId);
//     const wasDefault = addressToDelete?.isDefault;

//     // Remove the address
//     const deleteResult = await User.updateOne(
//       { _id: userId },
//       { $pull: { address: { _id: addressId } } }
//     );

//     if (deleteResult.matchedCount === 0) {
//       return NextResponse.json({ success: false, message: "Không thể xóa địa chỉ" }, { status: 500 });
//     }

//     // If the deleted address was default and there are remaining addresses, set the first one as default
//     if (wasDefault) {
//       await User.updateOne(
//         { _id: userId, "address.0": { $exists: true } },
//         { $set: { "address.0.isDefault": true } }
//       );
//     }

//     return NextResponse.json({ 
//       success: true, 
//       message: "Xóa địa chỉ thành công" 
//     }, { status: 200 });

//   } catch (error: any) {
//     console.error("DELETE Address Error:", error);
//     return NextResponse.json({ 
//       success: false, 
//       message: `Lỗi server: ${error.message}` 
//     }, { status: 500 });
//   }
// }



export const runtime = 'nodejs';
import { dbConnect } from "@/lib/mongodb";
import User from "@/model/user";
import { NextRequest, NextResponse } from "next/server";

type IAddress = {
  _id?: string;
  fullName: string;
  phone: string;
  province: string;
  district?: string;
  ward: string;
  street: string;
  isDefault: boolean;
};

// GET: Lấy danh sách địa chỉ
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ success: false, message: "Thiếu userId" }, { status: 400 });
    }

    const user = await User.findById(userId).select("address");
    if (!user) {
      return NextResponse.json({ success: false, message: "Không tìm thấy người dùng" }, { status: 404 });
    }

    const addresses = (user.address || []).map((addr: IAddress) => ({
      _id: addr._id?.toString() || "",
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      province: addr.province || "",
      district: addr.district || "",
      ward: addr.ward || "",
      street: addr.street || "",
      isDefault: addr.isDefault || false,
    }));

    return NextResponse.json({ success: true, addresses }, { status: 200 });
  } catch (error: any) {
    console.error("GET Address Error:", error);
    return NextResponse.json({ success: false, message: `Lỗi: ${error.message}` }, { status: 500 });
  }
}

// POST: Thêm địa chỉ mới
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) return NextResponse.json({ success: false, message: "Thiếu userId" }, { status: 400 });

    const body = await request.json();
    const { fullName, phone, province, district, ward, street, isDefault } = body;

    if (!fullName?.trim() || !phone?.trim() || !province?.trim() || !ward?.trim() || !street?.trim()) {
      return NextResponse.json({ success: false, message: "Vui lòng điền đầy đủ thông tin" }, { status: 400 });
    }

    if (!/^[0-9+\-\s()]{10,15}$/.test(phone.replace(/\s/g, ""))) {
      return NextResponse.json({ success: false, message: "Số điện thoại không hợp lệ" }, { status: 400 });
    }

    const newAddress: IAddress = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      province: province.trim(),
      district: district?.trim() || "",
      ward: ward.trim(),
      street: street.trim(),
      isDefault: Boolean(isDefault),
    };

    if (isDefault) {
      await User.updateOne({ _id: userId }, { $set: { "address.$[].isDefault": false } });
    } else {
      const existingUser = await User.findById(userId).select("address");
      if (!existingUser?.address?.length) newAddress.isDefault = true;
    }

    const result = await User.updateOne({ _id: userId }, { $push: { address: newAddress } });
    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, message: "Không tìm thấy người dùng" }, { status: 404 });
    }

    const updatedUser = await User.findById(userId).select("address");
    const createdAddress = updatedUser?.address?.at(-1) as IAddress | null;
    if (!createdAddress) {
      return NextResponse.json({ success: false, message: "Lỗi khi tạo địa chỉ" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Thêm địa chỉ thành công",
      address: {
        _id: createdAddress._id?.toString() || "",
        fullName: createdAddress.fullName,
        phone: createdAddress.phone,
        province: createdAddress.province,
        district: createdAddress.district,
        ward: createdAddress.ward,
        street: createdAddress.street,
        fullAddress: `${createdAddress.street}, ${createdAddress.ward}${createdAddress.district ? ", " + createdAddress.district : ""}, ${createdAddress.province}`,
        isDefault: createdAddress.isDefault,
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error("POST Address Error:", error);
    return NextResponse.json({ success: false, message: `Lỗi server: ${error.message}` }, { status: 500 });
  }
}

// PUT: Cập nhật địa chỉ
export async function PUT(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) return NextResponse.json({ success: false, message: "Thiếu userId" }, { status: 400 });

    const body = await request.json();
    const { addressId, fullName, phone, province, district, ward, street, isDefault } = body;
    if (!addressId) return NextResponse.json({ success: false, message: "Thiếu addressId" }, { status: 400 });

    if (!fullName?.trim() || !phone?.trim() || !province?.trim() || !ward?.trim() || !street?.trim()) {
      return NextResponse.json({ success: false, message: "Vui lòng điền đầy đủ thông tin" }, { status: 400 });
    }

    if (!/^[0-9+\-\s()]{10,15}$/.test(phone.replace(/\s/g, ""))) {
      return NextResponse.json({ success: false, message: "Số điện thoại không hợp lệ" }, { status: 400 });
    }

    const user = await User.findOne({ _id: userId, "address._id": addressId }, { address: 1 });
    if (!user) return NextResponse.json({ success: false, message: "Không tìm thấy người dùng hoặc địa chỉ" }, { status: 404 });

    if (isDefault) {
      await User.updateOne({ _id: userId }, { $set: { "address.$[].isDefault": false } });
    }

    const updateResult = await User.updateOne(
      { _id: userId, "address._id": addressId },
      {
        $set: {
          "address.$.fullName": fullName.trim(),
          "address.$.phone": phone.trim(),
          "address.$.province": province.trim(),
          "address.$.district": district?.trim() || "",
          "address.$.ward": ward.trim(),
          "address.$.street": street.trim(),
          "address.$.isDefault": Boolean(isDefault),
        },
      }
    );

    if (updateResult.matchedCount === 0) {
      return NextResponse.json({ success: false, message: "Không tìm thấy địa chỉ để cập nhật" }, { status: 404 });
    }

    const updatedUser = await User.findById(userId).select("address");
    const updatedAddress = updatedUser?.address?.find(
      (addr: IAddress) => addr._id?.toString() === addressId
    ) as IAddress | null;

    if (!updatedAddress) {
      return NextResponse.json({ success: false, message: "Lỗi khi lấy địa chỉ đã cập nhật" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Cập nhật địa chỉ thành công",
      address: {
        _id: updatedAddress._id?.toString() || "",
        fullName: updatedAddress.fullName,
        phone: updatedAddress.phone,
        province: updatedAddress.province,
        district: updatedAddress.district,
        ward: updatedAddress.ward,
        street: updatedAddress.street,
        fullAddress: `${updatedAddress.street}, ${updatedAddress.ward}${updatedAddress.district ? ", " + updatedAddress.district : ""}, ${updatedAddress.province}`,
        isDefault: updatedAddress.isDefault,
      },
    }, { status: 200 });
  } catch (error: any) {
    console.error("PUT Address Error:", error);
    return NextResponse.json({ success: false, message: `Lỗi server: ${error.message}` }, { status: 500 });
  }
}

// DELETE: Xóa địa chỉ
export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) return NextResponse.json({ success: false, message: "Thiếu userId" }, { status: 400 });

    const body = await request.json();
    const { addressId } = body;
    if (!addressId) return NextResponse.json({ success: false, message: "Thiếu addressId" }, { status: 400 });

    const user = await User.findOne({ _id: userId, "address._id": addressId }, { address: 1 });
    if (!user) return NextResponse.json({ success: false, message: "Không tìm thấy người dùng hoặc địa chỉ" }, { status: 404 });

    const addressToDelete = user.address?.find((addr: IAddress) => addr._id?.toString() === addressId);
    const wasDefault = addressToDelete?.isDefault;

    const deleteResult = await User.updateOne({ _id: userId }, { $pull: { address: { _id: addressId } } });
    if (deleteResult.matchedCount === 0) {
      return NextResponse.json({ success: false, message: "Không thể xóa địa chỉ" }, { status: 500 });
    }

    if (wasDefault) {
      await User.updateOne({ _id: userId, "address.0": { $exists: true } }, { $set: { "address.0.isDefault": true } });
    }

    return NextResponse.json({ success: true, message: "Xóa địa chỉ thành công" }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE Address Error:", error);
    return NextResponse.json({ success: false, message: `Lỗi server: ${error.message}` }, { status: 500 });
  }
}
