import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "InstituteOS | Institute Management",
  description: "A modern multi-branch computer institute management dashboard."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}