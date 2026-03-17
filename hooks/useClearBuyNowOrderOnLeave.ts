'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function useClearBuyNowOrderOnLeave() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Lưu path hiện tại
    const currentPath = pathname;

    // Hàm xóa localStorage khi rời trang
    const handleRouteChange = (url: string) => {
      if (url !== currentPath) {
        localStorage.removeItem('buyNowOrder');
      }
    };

    // Gắn sự kiện của Next.js router
    const originalPush = router.push;
    router.push = (...args) => {
      handleRouteChange(String(args[0]));
      return originalPush.apply(router, args);
    };

    // Khi dùng nút back/forward
    window.addEventListener('popstate', () => {
      localStorage.removeItem('buyNowOrder');
    });

    return () => {
      router.push = originalPush;
      window.removeEventListener('popstate', () => {
        localStorage.removeItem('buyNowOrder');
      });
    };
  }, [pathname, router]);
}
