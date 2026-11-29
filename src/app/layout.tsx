import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hitlist",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
