import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Technical Question",
};

export default function TechnicalQADetailLayout({ children }: LayoutProps<"/technical-qa/[id]">) {
  return children;
}
