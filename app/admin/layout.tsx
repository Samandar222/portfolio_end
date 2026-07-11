import type { Metadata } from "next";
import type { PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "Admin panel",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: PropsWithChildren) {
  return <>{children}</>;
}
