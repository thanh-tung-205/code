// export const runtime = 'nodejs';
// import { dbConnect } from "@/lib/mongodb";
// import User from "@/model/user";
// import { NextRequest, NextResponse } from "next/server";
// import bcrypt from "bcryptjs";

// export async function POST(request: NextRequest) {
//   try {
//     await dbConnect();

//     const body = await request.json();
//     const { userId, email, oldPassword, newPassword, isGoogleAccount } = body;

//     console.log('Change password request:', {
//       userId: userId ? 'provided' : 'missing',
//       email: email ? 'provided' : 'missing',
//       oldPassword: oldPassword ? 'provided' : 'missing',
//       isGoogleAccount
//     });

//     // Validate input
//     if (!newPassword || newPassword.length < 6) {
//       return NextResponse.json({
//         success: false,
//         message: "Mật khẩu mới phải có ít nhất 6 ký tự"
//       }, { status: 400 });
//     }

//     // Validate password strength
//     if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(newPassword)) {
//       return NextResponse.json({
//         success: false,
//         message: "Mật khẩu phải chứa ít nhất 1 chữ cái và 1 số"
//       }, { status: 400 });
//     }

//     let user;

//     if (isGoogleAccount) {
//       // Tài khoản Google chưa có mật khẩu - tìm theo email
//       if (!email) {
//         return NextResponse.json({
//           success: false,
//           message: "Thiếu email cho tài khoản Google"
//         }, { status: 400 });
//       }

//       user = await User.findOne({ email: email.toLowerCase().trim() });
//       if (!user) {
//         return NextResponse.json({
//           success: false,
//           message: "Không tìm thấy tài khoản"
//         }, { status: 404 });
//       }

//       console.log('Google account found:', {
//         email: user.email,
//         hasPassword: !!user.password,
//         provider: user.provider
//       });

//       // Tài khoản Google - tạo mật khẩu mới (không cần mật khẩu cũ)
//       const hashedPassword = await bcrypt.hash(newPassword, 12);
//       user.password = hashedPassword;

//     } else {
//       // Tài khoản thủ công hoặc tài khoản Google đã có mật khẩu
//       if (!userId && !email) {
//         return NextResponse.json({
//           success: false,
//           message: "Thiếu thông tin định danh (userId hoặc email)"
//         }, { status: 400 });
//       }

//       if (!oldPassword) {
//         return NextResponse.json({
//           success: false,
//           message: "Vui lòng nhập mật khẩu cũ"
//         }, { status: 400 });
//       }

//       // Tìm user theo userId hoặc email
//       if (userId) {
//         user = await User.findById(userId);
//       } else if (email) {
//         user = await User.findOne({ email: email.toLowerCase().trim() });
//       }

//       if (!user) {
//         return NextResponse.json({
//           success: false,
//           message: "Không tìm thấy tài khoản"
//         }, { status: 404 });
//       }

//       console.log('User found for password change:', {
//         id: user._id,
//         email: user.email,
//         hasPassword: !!user.password,
//         provider: user.provider
//       });

//       // Kiểm tra mật khẩu cũ
//       if (!user.password) {
//         return NextResponse.json({
//           success: false,
//           message: "Tài khoản chưa có mật khẩu. Vui lòng sử dụng chức năng tạo mật khẩu."
//         }, { status: 400 });
//       }

//       const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
//       if (!isOldPasswordValid) {
//         return NextResponse.json({
//           success: false,
//           message: "Mật khẩu cũ không chính xác"
//         }, { status: 400 });
//       }

//       // Kiểm tra mật khẩu mới không trùng mật khẩu cũ
//       const isSamePassword = await bcrypt.compare(newPassword, user.password);
//       if (isSamePassword) {
//         return NextResponse.json({
//           success: false,
//           message: "Mật khẩu mới phải khác mật khẩu cũ"
//         }, { status: 400 });
//       }

//       // Hash mật khẩu mới
//       const hashedPassword = await bcrypt.hash(newPassword, 12);
//       user.password = hashedPassword;
//     }

//     // Lưu user với mật khẩu mới
//     await user.save();

//     console.log('Password updated successfully for user:', user.email);

//     return NextResponse.json({
//       success: true,
//       message: isGoogleAccount 
//         ? "Tạo mật khẩu thành công! Bạn có thể đăng nhập bằng email/password."
//         : "Đổi mật khẩu thành công!",
//       data: {
//         hasPassword: true,
//         updatedAt: new Date()
//       }
//     }, { status: 200 });

//   } catch (error: any) {
//     console.error("Change password error:", error);
//     return NextResponse.json({
//       success: false,
//       message: `Lỗi server: ${error.message}`
//     }, { status: 500 });
//   }
// }

// // Không cho phép các method khác
// export async function GET() {
//   return NextResponse.json({
//     success: false,
//     message: "Method GET không được phép"
//   }, { status: 405 });
// }

// export async function PUT() {
//   return NextResponse.json({
//     success: false,
//     message: "Method PUT không được phép"
//   }, { status: 405 });
// }

// export async function DELETE() {
//   return NextResponse.json({
//     success: false,
//     message: "Method DELETE không được phép"
//   }, { status: 405 });
// }




// bỏ xử lý đổi mk gg ra 

export const runtime = 'nodejs';
import { dbConnect } from "@/lib/mongodb";
import User from "@/model/user";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const { userId, email, oldPassword, newPassword } = body;

    // Validate input
    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json({
        success: false,
        message: "Mật khẩu mới phải có ít nhất 6 ký tự"
      }, { status: 400 });
    }

    if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(newPassword)) {
      return NextResponse.json({
        success: false,
        message: "Mật khẩu phải chứa ít nhất 1 chữ cái và 1 số"
      }, { status: 400 });
    }

    if (!userId && !email) {
      return NextResponse.json({
        success: false,
        message: "Thiếu thông tin định danh (userId hoặc email)"
      }, { status: 400 });
    }

    if (!oldPassword) {
      return NextResponse.json({
        success: false,
        message: "Vui lòng nhập mật khẩu cũ"
      }, { status: 400 });
    }

    // Tìm user theo userId hoặc email
    let user;
    if (userId) {
      user = await User.findById(userId);
    } else if (email) {
      user = await User.findOne({ email: email.toLowerCase().trim() });
    }

    if (!user) {
      return NextResponse.json({
        success: false,
        message: "Không tìm thấy tài khoản"
      }, { status: 404 });
    }

    // Nếu user đăng ký bằng Google thì bỏ qua
    if (user.provider === "google") {
      return NextResponse.json({
        success: false,
        message: "Tài khoản Google không thể đổi mật khẩu"
      }, { status: 400 });
    }

    // Kiểm tra mật khẩu cũ
    if (!user.password) {
      return NextResponse.json({
        success: false,
        message: "Tài khoản chưa có mật khẩu."
      }, { status: 400 });
    }

    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isOldPasswordValid) {
      return NextResponse.json({
        success: false,
        message: "Mật khẩu cũ không chính xác"
      }, { status: 400 });
    }

    // Kiểm tra mật khẩu mới khác mật khẩu cũ
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return NextResponse.json({
        success: false,
        message: "Mật khẩu mới phải khác mật khẩu cũ"
      }, { status: 400 });
    }

    // Hash mật khẩu mới
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashedPassword;

    await user.save();

    console.log('Password updated successfully for user:', user.email);

    return NextResponse.json({
      success: true,
      message: "Đổi mật khẩu thành công!"
    }, { status: 200 });

  } catch (error: any) {
    console.error("Change password error:", error);
    return NextResponse.json({
      success: false,
      message: `Lỗi server: ${error.message}`
    }, { status: 500 });
  }
}

// Không cho phép method khác
export async function GET() {
  return NextResponse.json({ success: false, message: "Method GET không được phép" }, { status: 405 });
}
export async function PUT() {
  return NextResponse.json({ success: false, message: "Method PUT không được phép" }, { status: 405 });
}
export async function DELETE() {
  return NextResponse.json({ success: false, message: "Method DELETE không được phép" }, { status: 405 });
}
