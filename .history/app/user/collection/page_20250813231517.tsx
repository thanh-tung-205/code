// app/user/collection/page.tsx
import React from "react";
import "../../../public/styles/collection.css";
import Link from "next/link";
import MaxWidthWrapper from "../../components/maxWidthWrapper";
import { headers } from "next/headers";

export const dynamic = "force-dynamic"; // tránh cache SSR

interface Collection {
  _id: string;
  name: string;
  description?: string;
  thumbnail_url?: string;
  created_at?: string | Date;
}

// KHÔNG export hàm helper trong file Page
async function getAbsoluteBaseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;

  // tuỳ bản Next của bạn, headers() có thể cần await
  const h = await headers(); // nếu TS cảnh báo Promise thì dòng này là đúng
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

async function fetchCollections(): Promise<Collection[]> {
  const base = await getAbsoluteBaseUrl();

  // nếu bạn có 2 route khác nhau thì để cả 2; ở đây mình giữ 1 cho gọn
  const endpoints = [`${base}/api/collection`];

  for (const url of endpoints) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) return data as Collection[];
        if (data && Array.isArray((data as any).data)) return (data as any).data;
      }
      if (res.status === 404) continue;
      console.error("Fetch failed", url, res.status, await res.text());
    } catch (e) {
      console.error("Fetch error", url, e);
    }
  }
  return [];
}

export default async function CollectionPage() {
  const collections = await fetchCollections();

  return (
    <section className="collection">
      <div className="breadcrumb-collection">
        <MaxWidthWrapper>
          <Link href="#">Trang chủ</Link> / <span>Bộ sưu tập</span>
        </MaxWidthWrapper>
      </div>

      <div className="banner-collection">
        <img
          src="https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Ftse1.mm.bing.net%2Fth%2Fid%2FOIP.n2J-te2edVD91F8w6udMmgHaHa%3Fpid%3DApi&f=1&ipt=09b0d4c9441992325eee68eae6c81eba72035a34deca691c0b1998cec4b33bd5&ipo=images"
          alt="Collection banner"
        />
      </div>

      <div className="container-collection">
        {collections.length === 0 ? (
          <>
            <div className="brand-collection">
              <h2>Non BRANDED: Tối Giản, Tiết Kiệm, Phù Hợp Mọi Nơi</h2>
              <div className="images-collection">
                <img src="../images/image2.png" alt="Non Branded Look 1" />
              </div>
              <p className="content-collection">
                Non Branded không đơn thuần là một bộ sưu tập thời trang tối giản cho nam,
                nó là minh chứng sống động cho tinh thần AURA – nơi công nghệ và thời trang
                hòa quyện để tạo nên những điều kỳ diệu.
              </p>
            </div>

            <div className="brand-collection">
              <h2>Seventy Seven – Mặc Không Tuổi</h2>
              <div className="images-collection">
                <img src="../images/image2.png" alt="Seventy Seven Look 1" />
              </div>
              <p className="content-collection">
                Thời trang không chỉ là cách chúng ta thể hiện bản thân mà còn là một phần
                không thể thiếu trong cuộc sống hàng ngày...
              </p>
            </div>
          </>
        ) : (
          collections.map((c) => (
            <div className="brand-collection" key={c._id}>
              <h2>{c.name}</h2>
              <div className="images-collection">
                <img
                  src={
                    c.thumbnail_url && String(c.thumbnail_url).trim() !== ""
                      ? String(c.thumbnail_url)
                      : "../images/image2.png"
                  }
                  alt={c.name}
                />
              </div>
              {c.description && (
                <p className="content-collection">{c.description}</p>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
