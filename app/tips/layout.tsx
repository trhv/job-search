import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tips",
};

export default function TipsLayout({ children }: LayoutProps<"/tips">) {
  return children;
}
