"use client";

import { usePathname } from "next/navigation";
import AdminLayout from "../admin/layout";

export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/owner/dashboard")) {
    return children;
  }

  return <AdminLayout>{children}</AdminLayout>;
}
