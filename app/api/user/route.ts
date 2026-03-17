import { NextResponse } from "next/server";
export const runtime = "nodejs";
import { dbConnect } from "@/lib/mongodb";
import User from "@/model/user";
import bcrypt from "bcryptjs";

// ---- Helpers ----
const statusMapToNumber = (status?: string) => {
  switch (status) {
    case "inactive": return 0;
    case "pump_1": return 2;
    case "pump_2": return 3;
    case "pump_multi": return 4;
    case "active":
    default: return 1;
  }
};

const statusMapToString = (statusNum: number) => {
  switch (statusNum) {
    case 0: return "inactive";
    case 2: return "pump_1";
    case 3: return "pump_2";
    case 4: return "pump_multi";
    case 1:
    default: return "active";
  }
};

const formatPhone = (phone: string) => {
  let formatted = phone.trim();
  if (formatted.startsWith("0")) {
    formatted = "+84" + formatted.slice(1);
  } else if (!formatted.startsWith("+84") && !formatted.startsWith("+")) {
    formatted = "+84" + formatted;
  }
  return formatted;
};

const mapAddress = (addr: any) => ({
  _id: addr._id ? addr._id.toString() : undefined,
  fullName: addr.fullName || "",
  phone: addr.phone || "",
  province: addr.province || "",
  district: addr.district || "",
  ward: addr.ward || "",
  street: addr.street || addr.detail || "",
  isDefault: addr.isDefault || false,
});

// ---- GET: danh sách user ----
export async function GET() {
  try {
    await dbConnect();

    const users = await User.find({}).sort({ createdAt: -1 });
    const formatted = users.map((u) => ({
      id: u._id.toString(),
      name: u.fullName || u.username, // frontend nhận name
      username: u.username,           // vẫn trả kèm nếu cần
      email: u.email || "",
      phone: u.phone,
      address: (u.address || []).map((addr: any, idx: number) => ({
        ...mapAddress(addr),
        index: idx,
      })),
      role: u.role,
      status: statusMapToString(u.status),
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error) {
    console.error("GET Users Error:", error);
    return NextResponse.json({ success: false, message: "Lỗi khi lấy danh sách" }, { status: 500 });
  }
}

// ---- POST: tạo user ----
export async function POST(req: Request) {
  try {
    await dbConnect();
    const { name, password, phone, email, role, address, status } = await req.json();

    if (!name?.trim() || !password?.trim() || !phone?.trim()) {
      return NextResponse.json({ success: false, message: "Thiếu dữ liệu bắt buộc" }, { status: 400 });
    }
    if (password.trim().length < 6) {
      return NextResponse.json({ success: false, message: "Mật khẩu ≥ 6 ký tự" }, { status: 400 });
    }

    const formattedPhone = formatPhone(phone);

    const existing = await User.findOne({
      $or: [
        { username: name.trim() },
        { phone: formattedPhone },
        ...(email?.trim() ? [{ email: email.trim() }] : []),
      ],
    });
    if (existing) {
      let message = "Tên đã tồn tại";
      if (existing.phone === formattedPhone) message = "Số điện thoại đã được sử dụng";
      else if (email?.trim() && existing.email === email.trim()) message = "Email đã được sử dụng";
      return NextResponse.json({ success: false, message }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password.trim(), 12);
    const processedAddress = (address || []).map(mapAddress);

    const newUser = await User.create({
      username: name.trim(),
      fullName: name.trim(),
      password: hashedPassword,
      phone: formattedPhone,
      email: email?.trim() || "",
      address: processedAddress,
      role: role || "customer",
      status: statusMapToNumber(status),
    });

    const { password: _, ...userResponse } = newUser.toObject();

    return NextResponse.json({
      success: true,
      message: "Tạo thành công",
      user: {
        ...userResponse,
        id: userResponse._id.toString(),
        address: userResponse.address.map(mapAddress),
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error("POST User Error:", error);
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      const message = field === "phone" ? "SĐT đã dùng"
        : field === "username" ? "Tên đã tồn tại"
        : field === "email" ? "Email đã dùng"
        : "Dữ liệu trùng lặp";
      return NextResponse.json({ success: false, message }, { status: 409 });
    }
    return NextResponse.json({ success: false, message: `Lỗi tạo: ${error.message}` }, { status: 500 });
  }
}

// ---- PUT: cập nhật user ----
export async function PUT(req: Request) {
  try {
    await dbConnect();
    const { id, name, password, phone, email, role, status, address } = await req.json();

    if (!id || !name?.trim() || !phone?.trim()) {
      return NextResponse.json({ success: false, message: "Thiếu ID, tên hoặc SĐT" }, { status: 400 });
    }
    if (password?.trim() && password.trim().length < 6) {
      return NextResponse.json({ success: false, message: "Mật khẩu ≥ 6 ký tự" }, { status: 400 });
    }

    const formattedPhone = formatPhone(phone);

    const existing = await User.findOne({
      _id: { $ne: id },
      $or: [
        { username: name.trim() },
        { phone: formattedPhone },
        ...(email?.trim() ? [{ email: email.trim() }] : []),
      ],
    });
    if (existing) {
      let message = "Tên đã tồn tại";
      if (existing.phone === formattedPhone) message = "SĐT đã được sử dụng";
      else if (email?.trim() && existing.email === email.trim()) message = "Email đã được sử dụng";
      return NextResponse.json({ success: false, message }, { status: 409 });
    }

    const updateData: any = {
      username: name.trim(),
      fullName: name.trim(),
      phone: formattedPhone,
      email: email?.trim() || "",
      role: role || "customer",
      status: statusMapToNumber(status),
    };

    if (address) updateData.address = address.map(mapAddress);
    if (password?.trim()) updateData.password = await bcrypt.hash(password.trim(), 12);

    const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!updatedUser) return NextResponse.json({ success: false, message: "Không tìm thấy user" }, { status: 404 });

    const { password: _, ...userResponse } = updatedUser.toObject();
    return NextResponse.json({
      success: true,
      message: "Cập nhật thành công",
      user: {
        ...userResponse,
        id: userResponse._id.toString(),
        address: userResponse.address.map(mapAddress),
      },
    });
  } catch (error: any) {
    console.error("PUT User Error:", error);
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      const message = field === "phone" ? "SĐT đã dùng"
        : field === "username" ? "Tên đã tồn tại"
        : field === "email" ? "Email đã dùng"
        : "Dữ liệu trùng lặp";
      return NextResponse.json({ success: false, message }, { status: 409 });
    }
    return NextResponse.json({ success: false, message: `Lỗi cập nhật: ${error.message}` }, { status: 500 });
  }
}


// ---- DELETE: Xóa user ----
export async function DELETE(req: Request) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Thiếu ID người dùng" },
        { status: 400 }
      );
    }

    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy người dùng" },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: "Xóa người dùng thành công" 
    });

  } catch (error: any) {
    console.error("DELETE User Error:", error);
    return NextResponse.json(
      { success: false, message: `Lỗi xóa người dùng: ${error.message}` },
      { status: 500 }
    );
  }
}