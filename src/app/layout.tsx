import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://pixel.whybusyy.com"),
  title: "WhyBusyy · Pixel Portfolio",
  description:
    "프로덕트 엔지니어(프론트엔드) 유병규의 픽셀 아트 포트폴리오",
  openGraph: {
    title: "WhyBusyy · Pixel Portfolio",
    description:
      "서울 골목을 걸으며 사람들의 문제를 풀어 보세요. 풀 때마다 동네 모습이 바뀝니다.",
    type: "website",
    locale: "ko_KR",
  },
  twitter: {
    card: "summary_large_image",
    title: "WhyBusyy · Pixel Portfolio",
    description:
      "프로덕트 엔지니어(프론트엔드) 유병규의 픽셀 아트 포트폴리오",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#1f1b2e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full">
      <body className="h-full m-0 p-0">
        {children}
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={'{"token": "d6b84dad991b43d09652d792fd2747d0"}'}
        />
      </body>
    </html>
  );
}
