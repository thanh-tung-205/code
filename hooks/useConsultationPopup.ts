// hooks/useConsultationPopup.ts
'use client';

import { useState, useEffect } from 'react';

interface ConsultationData {
  content: string;
  imageUrl: string;
}

export const useConsultationPopup = () => {
  const [showPopup, setShowPopup] = useState(false);
  
  useEffect(() => {
    // Show popup every time user visits homepage
    const timer = setTimeout(() => {
      setShowPopup(true);
    }, 1000); // Delay 1 second after page load
    
    return () => clearTimeout(timer);
  }, []);
  
  const closePopup = () => {
    setShowPopup(false);
  };
  
  const resetPopup = () => {
    setShowPopup(true);
  };
  
  const handleConsultationSubmit = (data: ConsultationData) => {
    console.log('Consultation submitted:', data);
    
    // TODO: Implement your consultation logic here
    // For example:
    // - Send to API
    // - Save to database
    // - Send email notification
    // - Show success message
    
    // Example API call (uncomment when ready):
    // try {
    //   await fetch('/api/consultation', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(data)
    //   });
    //   alert('Đăng ký tư vấn thành công! Chúng tôi sẽ liên hệ với bạn sớm.');
    // } catch (error) {
    //   alert('Có lỗi xảy ra. Vui lòng thử lại.');
    // }
    
    // For now, just show success message
    alert('Cảm ơn bạn đã đăng ký tư vấn! Chúng tôi sẽ liên hệ với bạn sớm nhất.');
    
    // Close popup after submit
    closePopup();
  };
  
  return {
    showPopup,
    closePopup,
    resetPopup,
    handleConsultationSubmit,
  };
};