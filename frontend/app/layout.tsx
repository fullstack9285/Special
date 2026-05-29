import "./globals.css";
import React from 'react';

export const metadata = {
  title: "Learnova — Tələbələri repetitorlarla birləşdirən platforma",
  description: "Learnova ilə peşəkar repetitorlar tapın, dərsləri planlaşdırın və biliklərinizi artırın.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="az">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-white text-gray-900 antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
