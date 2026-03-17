import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { redirect } from "next/navigation";
import { dbConnect } from "@/lib/mongodb";
import Wishlist from "@/model/wishlist";
import "@/model/products";
import Link from "next/link";
import Header from "@/components/header/Header";
import WishlistClient from "./WishlistClient";
import Footer from "@/components/footer/footer";
import mongoose from "mongoose";
import ChatBox from "@/components/chat-box/ChatBox";

export const dynamic = "force-dynamic";

type ClientProduct = {
  id: string;
  name: string;
  price: number;
  sale?: number;
  images: string[];
};

export default async function WishlistPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  // ❌ Nếu không có userId thì redirect login
  if (!userId) {
    redirect(`/user/login?callbackUrl=${encodeURIComponent("/user/wishlist")}`);
  }

  // ❌ Nếu userId không phải ObjectId hợp lệ thì chặn luôn
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    console.warn("⚠️ Invalid userId in wishlist page:", userId);
    redirect(`/user/login?callbackUrl=${encodeURIComponent("/user/wishlist")}`);
  }

  await dbConnect();

  // ✅ Convert userId sang ObjectId an toàn
  const rows = await Wishlist.find({ id_user: new mongoose.Types.ObjectId(userId) })
    .populate({ path: "id_product", select: "_id name price sale images" })
    .lean();

  const products: ClientProduct[] = rows
    .map((r: any) => r?.id_product)
    .filter(Boolean)
    .map((p: any) => ({
      id: String(p._id),
      name: String(p.name ?? ""),
      price: Number(p.price ?? 0),
      sale: Number(p.sale ?? 0),
      images: Array.isArray(p.images) ? p.images.map((x: any) => String(x)) : [],
    }));

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <nav className="text-sm text-gray-500 mb-5">
          <Link href="/" className="hover:underline">Trang chủ</Link>
          <span className="mx-2">/</span>
          <span className="text-[#960130]">Yêu thích</span>
        </nav>
        <h1 className="text-[28px] md:text-[36px] font-semibold text-center mb-6 text-[#960130]">
          Mục yêu thích của bạn
        </h1>
        <WishlistClient initial={products} />
      </main>
      <Footer/>
      <ChatBox />
    </>
  );
}
