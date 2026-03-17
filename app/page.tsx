'use client';

import React, { useState, useEffect } from 'react';
import MaxWidthWrapper from '@/app/components/maxWidthWrapper';
import Header from './components/header/Header';
import FlashSale from './user/components/flash-sale/flash-sale';
import NewArrivals from './user/components/product/NewArrivals';
import Newsletter from './components/newsletter/NewsletterSignup';
import Footer from './components/footer/footer';
import BestSellers from './user/components/product/BestSellers';
import Recommendations from './user/components/product/Recommend';
import FullWidthBanner from './user/components/shared/FullWidthBanner';
import TrendSection from './components/trendsection/TrendSection';
import BannerSlider from './user/components/shared/BannerHero';
import FeatureCards from './user/components/shared/FeatureCards';
import ChatBox from './components/chat-box/ChatBox';

// ✅ Popup giới thiệu shop
import ShopInfoPopup from '@/components/ui/ShopInfoPopup';

export default function HomePage() {
  const [showPopup, setShowPopup] = useState(false);
  const [popupData, setPopupData] = useState<any>(null);

  useEffect(() => {
    const fetchPopup = async () => {
      try {
        const res = await fetch('/api/popup', { cache: 'no-store' });
        const data = await res.json();

        if (data?.isActive) {
          setPopupData(data);
          setShowPopup(true);
        }
      } catch (error) {
        console.error('Error fetching popup:', error);
      }
    };

    fetchPopup();
  }, []);

  const closePopup = () => setShowPopup(false);

  return (
    <>
      <Header />

      <main>
        <MaxWidthWrapper>
          <BannerSlider orders={[3, 4, 5]} />
        </MaxWidthWrapper>

        <MaxWidthWrapper>
          <FeatureCards />
        </MaxWidthWrapper>

        <FlashSale />
        <NewArrivals />

        <MaxWidthWrapper>
          <FullWidthBanner order={1} />
        </MaxWidthWrapper>

        <BestSellers />

        <MaxWidthWrapper>
          <FullWidthBanner order={2} />
        </MaxWidthWrapper>

        <Recommendations />
        <TrendSection />
        <Newsletter />

        <ChatBox />
      </main>

      <Footer />

      {popupData && (
        <ShopInfoPopup
          isOpen={showPopup}
          onClose={closePopup}
          title={popupData.title}
          description={popupData.description}
          imageUrl={popupData.imageUrl}
        />
      )}
    </>
  );
}
