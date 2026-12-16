import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Application History",
};

export default function TrackerDetailLayout({
  children,
}: LayoutProps<"/tracker/[id]">) {
  return children;
}
