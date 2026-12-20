import "./globals.css";
export const metadata = {
  title: "Ailemin İlaç Takibi",
  description: "Ailenizin ilaç kayıtları ve geçmişi",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/favicon.svg", apple: "/icon-192.png" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
