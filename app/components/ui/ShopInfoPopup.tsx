"use client";
import React from "react";

interface ShopInfoPopupProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  imageUrl?: string;
}

const ShopInfoPopup: React.FC<ShopInfoPopupProps> = ({
  isOpen,
  onClose,
  title,
  description,
  imageUrl,
}) => {
  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4"
        onClick={onClose}
      >
        <div
          className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md sm:max-w-lg w-full relative overflow-hidden transform transition-all duration-500 animate-slideUp border border-white/20"
          onClick={(e) => e.stopPropagation()}
          style={{
            boxShadow: '0 25px 50px -12px rgba(150, 1, 48, 0.25), 0 8px 32px rgba(0, 0, 0, 0.12)'
          }}
        >
          {/* Decorative top gradient line */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#960130] via-[#B3123D] to-[#960130]"></div>
          
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-gray-100/80 backdrop-blur-sm hover:bg-[#960130] hover:text-white transition-all duration-300 hover:rotate-90 hover:scale-110 group"
          >
            <svg
              className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors duration-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* Header section */}
          <div className="relative">
            {imageUrl ? (
              <div className="relative w-full h-56 sm:h-64 overflow-hidden">
                <img
                  src={imageUrl}
                  alt="Shop"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#960130]/80 via-[#960130]/20 to-transparent"></div>
                <div className="absolute bottom-4 left-6 right-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg">AuRa Store</h3>
                      <p className="text-white/80 text-sm">Thương Hiệu Uy Tín</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full h-56 sm:h-64 bg-gradient-to-br from-[#960130] via-[#B3123D] to-[#960130] flex items-center justify-center relative overflow-hidden">
                <div 
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                  }}
                ></div>
                <div className="text-center text-white z-10">
                  <div className="w-20 h-20 mx-auto mb-4 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 7h-3V6a4 4 0 0 0-8 0v1H5a1 1 0 0 0-1 1v11a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8a1 1 0 0 0-1-1zM10 6a2 2 0 0 1 4 0v1h-4V6zm8 13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9h2v1a1 1 0 0 0 2 0V9h4v1a1 1 0 0 0 2 0V9h2v10z"/>
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold">AuRa Store</h3>
                  <p className="text-white/80 text-sm mt-1">Premium Experience</p>
                </div>
              </div>
            )}
          </div>

          {/* Main content */}
          <div className="px-6 sm:px-8 py-6 sm:py-8">
            {/* Title with animated underline */}
            <div className="text-center mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3 leading-tight">
                {title}
              </h2>
              <div className="w-16 h-1 bg-gradient-to-r from-[#960130] to-[#B3123D] mx-auto rounded-full relative">
                <div className="absolute inset-0 bg-gradient-to-r from-[#B3123D] to-[#960130] rounded-full animate-pulse"></div>
              </div>
            </div>
            {/* Thêm description ngay dưới tiêu đề */}
            <p className="text-gray-700 text-base sm:text-lg font-medium text-center">
              {description}
            </p>

            {/* Description card */}
            {/* <div className="relative">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-inner">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-[#960130] rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-700 text-sm sm:text-base leading-relaxed font-medium">
                      {description}
                    </p>
                  </div>
                </div>
              </div>
            </div> */}

            {/* Action button */}
            <div className="flex justify-center mt-8">
              <button
                onClick={onClose}
                className="group relative px-8 py-3.5 bg-[#960130] hover:bg-[#B3123D] text-white font-semibold rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-[#B3123D]/25 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#B3123D] to-[#960130] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center space-x-2">
                  <span>Đã hiểu</span>
                  <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
              </button>
            </div>
          </div>

          {/* Floating decoration elements */}
          <div className="absolute top-20 -right-8 w-16 h-16 bg-[#960130]/10 rounded-full blur-xl animate-float"></div>
          <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-[#B3123D]/10 rounded-full blur-lg animate-float-delayed"></div>
        </div>
      </div>

      {/* Custom animations */}
      <style jsx global>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(40px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-10px) rotate(5deg);
          }
        }
        
        @keyframes float-delayed {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-8px) rotate(-3deg);
          }
        }
        
        .animate-slideUp {
          animation: slideUp 0.5s ease-out;
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-float-delayed {
          animation: float-delayed 3s ease-in-out infinite 1.5s;
        }
      `}</style>
    </>
  );
};

export default ShopInfoPopup;