import "./globals.css";
import { Poppins } from "next/font/google";
import { Toaster } from "react-hot-toast";

import { SectionProvider } from "@/context/SectionContext";
import { AuthProvider } from "@/context/AuthContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { CartProvider } from "@/context/CartContext";
import { AddressProvider } from "@/context/AddressContext";
import { ToastProvider } from "@/context/ToastContext";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
});

export const metadata = {
  title: "Fit & Co",
  description: "Premium fashion for men and women",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.className} ${poppins.variable} bg-gray-50 text-gray-900 antialiased`}>
        <ToastProvider>
          <AuthProvider>
            <SectionProvider>
              <WishlistProvider>
                <CartProvider>
                  <AddressProvider>

                    <Toaster
                      position="top-right"
                      toastOptions={{
                        style: {
                          borderRadius: "12px",
                          background: "#111827",
                          color: "#fff",
                        },
                      }}
                    />

                    <Navbar />

                    <main className="min-h-screen">{children}</main>

                    <Footer />

                  </AddressProvider>
                </CartProvider>
              </WishlistProvider>
            </SectionProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}