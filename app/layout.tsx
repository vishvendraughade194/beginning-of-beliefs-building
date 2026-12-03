import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { currentUser } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "Beginning of Beliefs Building",
  description: "A story academy where children practice honesty, kindness, discipline, and care through missions.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en">
      <body>
        <SiteHeader user={user} />
        <main className="mx-auto max-w-6xl px-4 pb-16">{children}</main>
      </body>
    </html>
  );
}
