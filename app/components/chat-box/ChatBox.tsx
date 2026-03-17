// "use client";
// import { useEffect, useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import ChatMessage from "./ChatMessage";
// import { MessageCircle, X } from "lucide-react";

// export default function ChatBox() {
//   const [isOpen, setIsOpen] = useState(false);
//   const [messages, setMessages] = useState<any[]>([]);
//   const [input, setInput] = useState("");
//   const [isBotTyping, setIsBotTyping] = useState(false);
//   const [hasGreeted, setHasGreeted] = useState(false);

//   const sendMessage = async (msg?: any) => {
//     // 👈 sửa chỗ này: msg có thể là object chứ không chỉ text
//     const text = typeof msg === "string" ? msg : msg?.text;
//     if (!text?.trim()) return;
  
//     // Nếu là localOnly thì chỉ update UI, không gọi API
//     if (msg?.localOnly) {
//       setMessages((prev) => [...prev, msg]);
//       return;
//     }
  
//     // 👇 nếu user gõ "cho tôi sản phẩm khác"
//     if (/sản phẩm khác/i.test(text)) {
//       const lastBot = [...messages].reverse().find((m) => m.sender === "bot");
//       if (lastBot?.otherProducts?.length) {
//         const nextProduct = lastBot.otherProducts.shift();
//         setMessages((prev) => [
//           ...prev,
//           { sender: "user", text },
//           {
//             sender: "bot",
//             text: `Đây là sản phẩm khác bạn có thể tham khảo:`,
//             product: nextProduct,
//             otherProducts: lastBot.otherProducts,
//           },
//         ]);
//         return;
//       }
//     }
  
//     // 🔽 gọi API
//     const newMsg = { sender: "user", text };
//     setMessages((prev) => [...prev, newMsg]);
//     setIsBotTyping(true);
  
//     // 👉 reset input ngay sau khi gửi
//     setInput("");  

//     const res = await fetch("/api/chat", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ message: text }),
//     });
//     const data = await res.json();
  
//     setIsBotTyping(false);
//     setMessages((prev) => [
//       ...prev,
//       {
//         sender: "bot",
//         text: data.reply,
//         product: data.product,
//         variant: data.variant,
//         variants: data.variants,
//         otherProducts: data.otherProducts,
//         quickReplies: data.quickReplies,
//       },
//     ]);
//   };
  

//   useEffect(() => {
//     if (isOpen && !hasGreeted) {
//       setMessages((prev) => [
//         ...prev,
//         {
//           sender: "bot",
//           text: "Xin chào 👋, mình là AURA ChatBot. Bạn muốn tìm sản phẩm gì ạ?",
//           quickReplies: ["Áo thun", "Quần jean", "Áo sơ mi"],
//         },
//       ]);
//       setHasGreeted(true);
//     }
//   }, [isOpen, hasGreeted]);

//   return (
//     <div className="fixed bottom-5 right-5 z-50">
//       {/* Nút mở/đóng */}
//       {!isOpen && (
//         <motion.button
//           whileTap={{ scale: 0.9 }}
//           onClick={() => setIsOpen(true)}
//           className="bg-[#960130] text-white p-4 rounded-full shadow-2xl flex items-center justify-center hover:opacity-90"
//         >
//           <MessageCircle size={24} />
//         </motion.button>
//       )}

//       {/* Chatbox */}
//       <AnimatePresence>
//         {isOpen && (
//           <motion.div
//             initial={{ opacity: 0, y: 100 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: 100 }}
//             transition={{ duration: 0.3 }}
//             className="w-96 h-[550px] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
//           >
//             {/* Header */}
//             <div className="bg-gradient-to-r from-[#960130] to-[#c01740] text-white px-4 py-3 flex justify-between items-center">
//               <span className="font-semibold">🤖 AURA ChatBot</span>
//               <button
//                 onClick={() => setIsOpen(false)}
//                 className="hover:bg-white/20 p-1 rounded-full"
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             {/* Messages */}
//             <div className="flex-1 overflow-y-auto p-3">
//               {messages.map((msg, i) => (
//               <ChatMessage
//               key={i}
//               message={msg}
//               onNewMessage={(newMsg) => sendMessage(newMsg)} // ✅ truyền cả object
//             />
//               ))}

//               {/* Typing indicator */}
//               {isBotTyping && (
//                 <div className="flex justify-start mb-3">
//                   <div className="bg-gray-200 px-3 py-2 rounded-2xl rounded-bl-none shadow text-gray-600 text-sm flex gap-1">
//                     <span className="animate-bounce">•</span>
//                     <span className="animate-bounce [animation-delay:0.2s]">•</span>
//                     <span className="animate-bounce [animation-delay:0.4s]">•</span>
//                   </div>
//                 </div>
//               )}
//             </div>

//          {/* Input */}
//           <div className="p-3 border-t bg-white flex items-end gap-2">
//             <textarea
//               className="flex-1 border rounded-2xl px-4 py-2 text-sm focus:ring-2 focus:ring-[#960130] outline-none resize-none overflow-hidden max-h-40 leading-5"
//               value={input}
//               onChange={(e) => {
//                 e.target.style.height = "auto"; // reset height
//                 e.target.style.height = `${e.target.scrollHeight}px`; // auto resize
//                 setInput(e.target.value);
//               }}
//               placeholder="Nhập tin nhắn..."
//               rows={1}
//             />
//             <button
//               onClick={() => sendMessage(input)}
//               className="bg-[#960130] text-white px-4 py-2 rounded-full hover:opacity-90 h-fit self-end"
//             >
//               Gửi
//             </button>
//           </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }






  "use client";

  import { useEffect, useState } from "react";
  import { motion, AnimatePresence } from "framer-motion";
  import ChatMessage from "./ChatMessage";
  import { MessageCircle, X } from "lucide-react";

  export default function ChatBox() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<any[]>([]);
    const [input, setInput] = useState("");
    const [isBotTyping, setIsBotTyping] = useState(false);
    const [hasGreeted, setHasGreeted] = useState(false);

    const sendMessage = async (msg?: any) => {
      const text = typeof msg === "string" ? msg : msg?.text;
      if (!text?.trim()) return;

      // Nếu là localOnly thì chỉ update UI
      if (msg?.localOnly) {
        setMessages((prev) => [...prev, msg]);
        return;
      }

      // Nếu user nhắn "sản phẩm khác"
      if (/sản phẩm khác/i.test(text)) {
        const lastBot = [...messages].reverse().find((m) => m.sender === "bot");
        if (lastBot?.otherProducts?.length) {
          const nextProduct = lastBot.otherProducts.shift();
          setMessages((prev) => [
            ...prev,
            { sender: "user", text },
            {
              sender: "bot",
              text: `Đây là sản phẩm khác bạn có thể tham khảo:`,
              product: nextProduct,
              otherProducts: lastBot.otherProducts,
            },
          ]);
          return;
        }
      }

      // 🆕 xác định xem user muốn nhiều sản phẩm hay 1 sản phẩm
      const isMultiRequest = /\d+\s*(sản phẩm|áo|quần|phụ kiện)/i.test(text);

      const newMsg = { sender: "user", text };
      setMessages((prev) => [...prev, newMsg]);
      setIsBotTyping(true);
      setInput("");

      // Gọi API tương ứng
      const res = await fetch(isMultiRequest ? "/api/chat/chat-multi" : "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();
      setIsBotTyping(false);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: data.reply,
          product: data.product,
          products: data.products,
          variant: data.variant,
          variants: data.variants,
          otherProducts: data.otherProducts,
          quickReplies: data.quickReplies,
        },
      ]);
    };

    // Gửi lời chào khi mở chat lần đầu
    useEffect(() => {
      if (isOpen && !hasGreeted) {
        setMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text: "Xin chào 👋, mình là AURA ChatBot. Bạn muốn tìm sản phẩm gì ạ?",
            quickReplies: ["Áo thun", "Quần jean", "Áo sơ mi"],
          },
        ]);
        setHasGreeted(true);
      }
    }, [isOpen, hasGreeted]);

    return (
      <div className="fixed bottom-5 right-5 z-50">
        {/* Nút mở chat */}
        {!isOpen && (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            className="bg-[#960130] text-white p-4 rounded-full shadow-2xl flex items-center justify-center hover:opacity-90"
          >
            <MessageCircle size={24} />
          </motion.button>
        )}

        {/* Chatbox */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ duration: 0.3 }}
              className="w-96 h-[550px] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-[#960130] to-[#c01740] text-white px-4 py-3 flex justify-between items-center">
                <span className="font-semibold">🤖 AURA ChatBot</span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="hover:bg-white/20 p-1 rounded-full"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-3">
                {messages.map((msg, i) => (
                  <ChatMessage
                    key={i}
                    message={msg}
                    onNewMessage={(newMsg) => sendMessage(newMsg)}
                  />
                ))}

                {/* Hiệu ứng bot đang gõ */}
                {isBotTyping && (
                  <div className="flex justify-start mb-3">
                    <div className="bg-gray-200 px-3 py-2 rounded-2xl rounded-bl-none shadow text-gray-600 text-sm flex gap-1">
                      <span className="animate-bounce">•</span>
                      <span className="animate-bounce [animation-delay:0.2s]">•</span>
                      <span className="animate-bounce [animation-delay:0.4s]">•</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="p-3 border-t bg-white flex items-end gap-2">
                <textarea
                  className="flex-1 border rounded-2xl px-4 py-2 text-sm focus:ring-2 focus:ring-[#960130] outline-none resize-none overflow-hidden max-h-40 leading-5"
                  value={input}
                  onChange={(e) => {
                    e.target.style.height = "auto";
                    e.target.style.height = `${e.target.scrollHeight}px`;
                    setInput(e.target.value);
                  }}
                  placeholder="Nhập tin nhắn..."
                  rows={1}
                />
                <button
                  onClick={() => sendMessage(input)}
                  className="bg-[#960130] text-white px-4 py-2 rounded-full hover:opacity-90 h-fit self-end"
                >
                  Gửi
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

