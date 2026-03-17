"use client";

import { SessionProvider } from "next-auth/react";

import { ToastContainer } from "react-toastify";

type Props = { children: React.ReactNode; session?: any };

export default function Providers({ children, session }: Props) {
  return (
    <SessionProvider session={session}>
      {children}
      <ToastContainer
  position="top-right"
  autoClose={600}
  hideProgressBar={false}
  newestOnTop={false}
  closeOnClick
  pauseOnFocusLoss={false} // ⬅ tắt dừng khi mất focus
  draggable
  pauseOnHover={false} // ⬅ tắt dừng khi hover
  theme="colored"
/>
    </SessionProvider>
  );
}

//import { Toaster } from "sonner";
      {/* <Toaster
        position="top-right"
        closeButton
        duration={2800}
        toastOptions={{
          classNames: {
            toast:
              "rainbow-animate text-white shadow-xl rounded-xl border-0 min-w-[360px] p-4 text-[16px]",
            title: "text-white",
            description: "text-white/90",
            actionButton: "bg-white/20 hover:bg-white/30 text-white",
            cancelButton: "bg-black/20 hover:bg-black/30 text-white",
          },
        }}
      /> */}