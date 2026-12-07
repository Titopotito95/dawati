import "./globals.css";

export const metadata = {
  title: process.env.NEXT_PUBLIC_STORE_NAME || "متجر الكروت",
  robots: { index: false, follow: false },
};

export const viewport = { width: "device-width", initialScale: 1, themeColor: "#0f172a" };

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
