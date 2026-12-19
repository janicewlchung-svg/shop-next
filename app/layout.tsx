import type { Metadata, Viewport } from "next";
import { DM_Sans, Outfit } from "next/font/google";
import { CartProvider } from "./components/CartProvider";
import Footer from "./components/Footer";
import Header from "./components/Header";
import ShopShell from "./components/ShopShell";
import { SITE_NAME, SITE_TAGLINE } from "./lib/site";
import "./globals.css";

const cafeSans = DM_Sans({
  variable: "--font-cafe-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const cafeHeading = Outfit({
  variable: "--font-cafe-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: `${SITE_NAME} — ${SITE_TAGLINE}`,
  openGraph: {
    title: SITE_NAME,
    description: SITE_TAGLINE,
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cafeSans.variable} ${cafeHeading.variable} h-full antialiased`}
    >
      <body className="font-sans min-h-full flex flex-col">
        <CartProvider>
          <ShopShell>
            <Header />
            {children}
            <Footer />
          </ShopShell>
        </CartProvider>
      </body>
    </html>
  );
}
