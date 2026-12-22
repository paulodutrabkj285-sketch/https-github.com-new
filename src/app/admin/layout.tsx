import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Painel Administrativo PMN", manifest: "/admin/painel.webmanifest",
  robots: { index: false, follow: false }, appleWebApp: { capable: true, title: "Painel PMN" },
};
export default function AdminLayout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
