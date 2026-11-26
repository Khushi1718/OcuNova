import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ocunova",
  description: "AI-powered retinal screening for early detection of diabetic retinopathy",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600&family=Poppins:wght@700&family=Space+Grotesk:wght@500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full m-0 bg-white overflow-x-hidden">{children}</body>
    </html>
  );
}
