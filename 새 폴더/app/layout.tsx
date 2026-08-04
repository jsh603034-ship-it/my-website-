import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Roomly", description: "사진 기반 3D 가구 배치 플래너" };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="ko"><body>{children}</body></html> }
