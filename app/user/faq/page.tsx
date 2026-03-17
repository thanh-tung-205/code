"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/footer";

const faqs = [
  {
    question: "Làm sao để đăng ký tài khoản?",
    answer:
      "Bạn có thể đăng ký tài khoản bằng cách nhấn vào nút Đăng ký ở góc phải trên cùng và điền đầy đủ thông tin.",
  },
  {
    question: "Tôi quên mật khẩu thì phải làm sao?",
    answer:
      "Bạn hãy nhấn vào nút Quên mật khẩu trên trang đăng nhập, sau đó làm theo hướng dẫn để đặt lại mật khẩu.",
  },
  {
    question: "Có hỗ trợ giao hàng toàn quốc không?",
    answer:
      "Chúng tôi có hỗ trợ giao hàng toàn quốc với nhiều phương thức vận chuyển linh hoạt.",
  },
  {
    question: "Làm sao để liên hệ chăm sóc khách hàng?",
    answer:
      "Bạn có thể gọi hotline +84 866 817 644 hoặc gửi email đến aurashop.cloud1@gmail.com để được hỗ trợ.",
  },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <>
    <Header/>
    <div className="bg-gradient-to-b from-gray-50 to-white py-12 px-4 pb-24">
      <div className="max-w-3xl mx-auto">
        {/* Tiêu đề */}
        <div className="text-center mb-12">
          <HelpCircle className="w-12 h-12 mx-auto text-[#B3123D]" />
          <h1 className="text-4xl font-bold mt-4 text-gray-900">
            Câu hỏi thường gặp
          </h1>
          <p className="text-gray-600 mt-2">
            Giải đáp nhanh những thắc mắc thường gặp của bạn
          </p>
        </div>

        {/* Danh sách FAQ */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition"
            >
              <button
                className="w-full flex justify-between items-center px-6 py-4 text-left"
                onClick={() => toggleFAQ(index)}
              >
                <span className="font-semibold text-gray-800">
                  {faq.question}
                </span>
                {openIndex === index ? (
                  <ChevronUp className="w-5 h-5 text-[#B3123D]" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </button>

              {/* Animation mở/đóng */}
              <AnimatePresence initial={false}>
                {openIndex === index && (
                  <motion.div
                    key="content"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-4 text-gray-600">{faq.answer}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </div>
    <Footer/>
    </>
  );
}
