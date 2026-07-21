import "./globals.css";
import type { Metadata } from "next";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: {
    default: "Jarvis OS — Your Personal AI Operating System",
    template: "%s · Jarvis OS",
  },
  description:
    "Jarvis OS is a personal AI assistant that reads PDFs, browses the web, manages your calendar, searches email, drafts documents, and remembers your conversations.",
  metadataBase: new URL("https://jarvis-os.example.com"),
  openGraph: {
    title: "Jarvis OS — Your Personal AI Operating System",
    description: "One assistant. Every task. Chat, PDFs, calendar, email, documents, and more.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

const themeScript = `
try {
  var t = localStorage.getItem('jarvis:theme');
  if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  }
} catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">Skip to main content</a>
        <ToastProvider>
          <div id="main">{children}</div>
        </ToastProvider>
      </body>
    </html>
  );
}
