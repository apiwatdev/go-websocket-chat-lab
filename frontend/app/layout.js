export const metadata = {
  title: "Go WebSocket Chat Lab",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
