import { dbConnect } from "@/lib/mongodb";
export const runtime = "nodejs";
import User from "@/model/user";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";

// GET: Lấy thông tin người dùng theo ID
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    
    const session = await getServerSession(authOptions);
    
    // Await the params before using them
    const { id } = await context.params;

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Không có quyền truy cập" },
        { status: 401 }
      );
    }

    // Admin có thể truy cập bất kỳ tài khoản nào, user chỉ truy cập được tài khoản của mình
    const sessionUser = session.user as any;
    const currentUserId = sessionUser.id || sessionUser._id;
    const userRole = sessionUser.role;
    
    if (userRole !== 'admin' && currentUserId !== id) {
      return NextResponse.json(
        { success: false, message: "Không có quyền truy cập dữ liệu này" },
        { status: 403 }
      );
    }

    const user = await User.findById(id).select('-password');
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy người dùng" },
        { status: 404 }
      );
    }

    // Format user data theo model thực tế
    const userData = {
      _id: user._id.toString(),
      id: user._id.toString(), // Thêm alias cho id
      username: user.username,
      email: user.email,
      phone: user.phone,
      name: user.username, // Sử dụng username làm name
      role: user.role,
      status: user.status, // Number: 1 = active, 0 = inactive
      address: user.address || [],
      provider: user.provider,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      // Thêm các field cần thiết cho frontend
      orderCount: 0 // Tạm thời hardcode, sẽ tính từ orders API
    };

    return NextResponse.json(
      { success: true, user: userData },
      { status: 200 }
    );

  } catch (error: any) {
    console.error("GET User Error:", error);
    return NextResponse.json(
      { success: false, message: `Lỗi server: ${error.message}` },
      { status: 500 }
    );
  }
}

// khúc này fix password của qui
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    const { id } = await context.params;

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Không có quyền truy cập" },
        { status: 401 }
      );
    }

    const sessionUser = session.user as any;
    const currentUserId = sessionUser.id || sessionUser._id;
    const userRole = sessionUser.role;

    // ✅ Admin có thể cập nhật bất kỳ tài khoản nào
    if (userRole !== "admin" && currentUserId !== id) {
      return NextResponse.json(
        { success: false, message: "Không có quyền cập nhật dữ liệu này" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      username,
      email,
      phone,
      name,
      role,
      status,
      address,
      provider,
      password, // 🔥 thêm mật khẩu
    } = body;

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy người dùng" },
        { status: 404 }
      );
    }

    const updateData: any = {};

    // ✅ Username
    const newUsername = username || name;
    if (newUsername && newUsername.trim() !== user.username) {
      const existingUser = await User.findOne({
        username: newUsername.trim(),
        _id: { $ne: id },
      });
      if (existingUser) {
        return NextResponse.json(
          { success: false, message: "Tên đăng nhập đã tồn tại" },
          { status: 400 }
        );
      }
      updateData.username = newUsername.trim();
    }

    // ✅ Email
    if (email && email.trim() !== user.email) {
      const existingUser = await User.findOne({
        email: email.trim().toLowerCase(),
        _id: { $ne: id },
      });
      if (existingUser) {
        return NextResponse.json(
          { success: false, message: "Email đã tồn tại" },
          { status: 400 }
        );
      }
      updateData.email = email.trim().toLowerCase();
    }

    // ✅ Phone
    if (phone !== undefined) {
      updateData.phone = phone?.trim() || "";
    }

    // ✅ Password
    if (password && password.trim().length >= 6) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password.trim(), salt);
      updateData.password = hashedPassword;
    }

    // ✅ Admin có thể cập nhật role, status, address, provider
    if (userRole === "admin") {
      if (role !== undefined) {
        const validRoles = ["admin", "product-lead", "content-lead", "customer"];
        if (validRoles.includes(role)) {
          updateData.role = role;
        }
      }

      if (status !== undefined) {
        let numericStatus: number;
        if (typeof status === "string") {
          switch (status) {
            case "active":
              numericStatus = 1;
              break;
            case "inactive":
              numericStatus = 0;
              break;
            default:
              numericStatus = 1;
          }
        } else {
          numericStatus = Number(status);
        }
        updateData.status = numericStatus;
      }

      if (address !== undefined) {
        updateData.address = address;
      }

      if (provider !== undefined) {
        updateData.provider = provider;
      }
    }

    updateData.updatedAt = new Date();

    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, message: "Không thể cập nhật người dùng" },
        { status: 400 }
      );
    }

    const userData = {
      _id: updatedUser._id.toString(),
      id: updatedUser._id.toString(),
      username: updatedUser.username,
      email: updatedUser.email,
      phone: updatedUser.phone,
      name: updatedUser.username,
      role: updatedUser.role,
      status: updatedUser.status === 1 ? "active" : "inactive",
      address: updatedUser.address || [],
      provider: updatedUser.provider,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
      orderCount: 0,
    };

    return NextResponse.json(
      {
        success: true,
        message: "Cập nhật thông tin thành công",
        data: userData,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("PUT User Error:", error);
    return NextResponse.json(
      { success: false, message: `Lỗi server: ${error.message}` },
      { status: 500 }
    );
  }
}

// export async function PUT(
//   request: NextRequest,
//   context: { params: Promise<{ id: string }> }
// ) {
//   try {
//     await dbConnect();
//     const session = await getServerSession(authOptions);
//     const { id } = await context.params;

//     if (!session?.user) {
//       return NextResponse.json(
//         { success: false, message: "Không có quyền truy cập" },
//         { status: 401 }
//       );
//     }

//     const sessionUser = session.user as any;
//     const currentUserId = sessionUser.id || sessionUser._id;
//     const userRole = sessionUser.role;
    
//     // Debug session
//     console.log('=== DEBUG SESSION ===');
//     console.log('Session user:', sessionUser);
//     console.log('Current user ID:', currentUserId);
//     console.log('User role:', userRole);
//     console.log('Target ID to update:', id);
//     console.log('====================');
    
//     // ✅ QUAN TRỌNG: Admin có thể cập nhật bất kỳ tài khoản nào
//     if (userRole !== 'admin' && currentUserId !== id) {
//       return NextResponse.json(
//         { success: false, message: "Không có quyền cập nhật dữ liệu này" },
//         { status: 403 }
//       );
//     }

//     const body = await request.json();
//     console.log('Request body:', body);
    
//     // ✅ Chỉ lấy các field có trong model
//     const { 
//       username, 
//       email, 
//       phone, 
//       name, // Frontend gửi name, chuyển thành username
//       role, 
//       status, 
//       address,
//       provider
//     } = body;

//     const user = await User.findById(id);
//     if (!user) {
//       return NextResponse.json(
//         { success: false, message: "Không tìm thấy người dùng" },
//         { status: 404 }
//       );
//     }

//     // Chuẩn bị dữ liệu cập nhật
//     const updateData: any = {};
    
//     // Xử lý username (có thể từ field name hoặc username)
//     const newUsername = username || name;
//     if (newUsername && newUsername.trim() !== user.username) {
//       const existingUser = await User.findOne({ 
//         username: newUsername.trim(), 
//         _id: { $ne: id } 
//       });
//       if (existingUser) {
//         return NextResponse.json(
//           { success: false, message: "Tên đăng nhập đã tồn tại" },
//           { status: 400 }
//         );
//       }
//       updateData.username = newUsername.trim();
//     }

//     // Kiểm tra trùng lặp email
//     if (email && email.trim() !== user.email) {
//       const existingUser = await User.findOne({ 
//         email: email.trim().toLowerCase(), 
//         _id: { $ne: id } 
//       });
//       if (existingUser) {
//         return NextResponse.json(
//           { success: false, message: "Email đã tồn tại" },
//           { status: 400 }
//         );
//       }
//       updateData.email = email.trim().toLowerCase();
//     }

//     // Cập nhật phone (không có unique constraint)
//     if (phone !== undefined) {
//       updateData.phone = phone?.trim() || "";
//     }
    
//     // ✅ Admin có thể cập nhật role và status
//     if (userRole === 'admin') {
//       if (role !== undefined) {
//         // Validate role
//         const validRoles = ["admin", "product-lead", "content-lead", "customer"];
//         if (validRoles.includes(role)) {
//           updateData.role = role;
//         }
//       }
      
//       if (status !== undefined) {
//         // Chuyển đổi string status thành number
//         let numericStatus: number;
//         if (typeof status === 'string') {
//           switch (status) {
//             case 'active':
//               numericStatus = 1;
//               break;
//             case 'inactive':
//               numericStatus = 0;
//               break;
//             default:
//               numericStatus = 1; // Default active
//           }
//         } else {
//           numericStatus = Number(status);
//         }
//         updateData.status = numericStatus;
//       }
      
//       if (address !== undefined) {
//         updateData.address = address;
//       }
      
//       if (provider !== undefined) {
//         updateData.provider = provider;
//       }
//     }
    
//     updateData.updatedAt = new Date();

//     console.log('Update data:', updateData);

//     const updatedUser = await User.findByIdAndUpdate(
//       id, 
//       updateData, 
//       { new: true, runValidators: true }
//     ).select('-password');

//     if (!updatedUser) {
//       return NextResponse.json(
//         { success: false, message: "Không thể cập nhật người dùng" },
//         { status: 400 }
//       );
//     }

//     // Format user data trả về
//     const userData = {
//       _id: updatedUser._id.toString(),
//       id: updatedUser._id.toString(),
//       username: updatedUser.username,
//       email: updatedUser.email,
//       phone: updatedUser.phone,
//       name: updatedUser.username, // Sử dụng username làm name
//       role: updatedUser.role,
//       status: updatedUser.status === 1 ? 'active' : 'inactive', // Chuyển number thành string cho frontend
//       address: updatedUser.address || [],
//       provider: updatedUser.provider,
//       createdAt: updatedUser.createdAt,
//       updatedAt: updatedUser.updatedAt,
//       orderCount: 0 // Tạm thời
//     };

//     return NextResponse.json(
//       { 
//         success: true, 
//         message: "Cập nhật thông tin thành công",
//         data: userData // Frontend expect 'data' field
//       },
//       { status: 200 }
//     );
    
//   } catch (error: any) {
//     console.error("PUT User Error:", error);
//     return NextResponse.json(
//       { success: false, message: `Lỗi server: ${error.message}` },
//       { status: 500 }
//     );
//   }
// }

// DELETE: Xóa người dùng
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    
    const session = await getServerSession(authOptions);
    
    // Await the params before using them
    const { id } = await context.params;

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Không có quyền truy cập" },
        { status: 401 }
      );
    }

    const sessionUser = session.user as any;
    const currentUserId = sessionUser.id || sessionUser._id;
    const userRole = sessionUser.role;
    
    // ✅ Admin có thể xóa bất kỳ tài khoản nào (trừ chính mình)
    if (userRole !== 'admin' && currentUserId !== id) {
      return NextResponse.json(
        { success: false, message: "Không có quyền xóa tài khoản này" },
        { status: 403 }
      );
    }

    // Ngăn admin xóa chính tài khoản của mình
    if (userRole === 'admin' && currentUserId === id) {
      return NextResponse.json(
        { success: false, message: "Không thể xóa tài khoản admin hiện tại" },
        { status: 400 }
      );
    }

    const user = await User.findById(id);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy người dùng" },
        { status: 404 }
      );
    }

    await User.findByIdAndDelete(id);

    return NextResponse.json(
      { 
        success: true, 
        message: "Xóa tài khoản thành công" 
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error("DELETE User Error:", error);
    return NextResponse.json(
      { success: false, message: `Lỗi server: ${error.message}` },
      { status: 500 }
    );
  }
}