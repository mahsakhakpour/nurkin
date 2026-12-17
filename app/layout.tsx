import type { Metadata } from "next";
import { Inter, Roboto_Condensed } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

const robotoCondensed = Roboto_Condensed({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-roboto-condensed",
});

export const metadata: Metadata = {
  title: "NurKin | Complete Family Health Record",
  description: "Your child's care, all in one place",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={robotoCondensed.variable}>
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}