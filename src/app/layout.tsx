import type { Metadata } from "next";
import "./styles/normalize.css";
import "./styles/rwd.css";
import "./styles/globals.css";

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
