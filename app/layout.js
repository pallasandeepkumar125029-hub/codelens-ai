import "./globals.css";

export const metadata = {
  title: "CodeLens AI — Smart Code Reviewer",
  description:
    "Real-time AI code review, bug detection, security analysis, and performance optimization.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans bg-[#F0F3F6] text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}
