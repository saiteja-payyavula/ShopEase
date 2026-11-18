import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "./components/account/auth-provider";
import { CartProvider } from "./components/cart/cart-provider";
import { WishlistProvider } from "./components/wishlist/wishlist-provider";
import { StorefrontChrome } from "./components/storefront-chrome";
import { StorefrontFooter } from "./components/storefront-footer";
import { StorefrontHeader } from "./components/storefront-header";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ShopEase | Modern Commerce",
  description: "Discover thoughtfully curated products at ShopEase.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <StorefrontChrome
                footer={<StorefrontFooter />}
                header={<StorefrontHeader />}
              >
                {children}
              </StorefrontChrome>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
