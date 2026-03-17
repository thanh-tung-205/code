import { Suspense } from "react";
import SalePageContent from "./SalePageContent";
import ChatBox from "@/components/chat-box/ChatBox";

export default function SalePage() {
  return (
    <Suspense fallback={<div>Đang tải khuyến mãi...</div>}>
      <SalePageContent />
       <ChatBox />
    </Suspense>
  );
}
