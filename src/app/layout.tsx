
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DropEmperor | Project Hub",
  description:
    "Discover promising projects and opportunities. Follow DropEmperor for updates.",
};

function FounderHeader() {
  return (
    <header className="founder-header">
      <div className="founder-inner">
        <a href="/" className="founder-brand">
          <span className="founder-crown">D</span>
          <span className="founder-name">
            <strong>DropEmperor</strong>
            <small>FOUNDER</small>
          </span>
        </a>

        <div className="founder-right">
          <p className="founder-message">
            Follow us for the best opportunities
          </p>

          <nav className="social-links" aria-label="Social profiles">
            <a
              href="https://x.com/DropEmperor"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon"
              aria-label="Follow on X"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.6 22H2.4l7.3-8.4L1.8 2h6.5l4.4 6.8L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z"
                />
              </svg>
            </a>

            <a
              href="https://t.me/DropEmperor"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon telegram-icon"
              aria-label="Join on Telegram"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.8 3.2 18.5 20c-.2 1.2-.9 1.5-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L6 13.6l-5-1.6c-1.1-.4-1.1-1.1.2-1.6L20.7 2c.9-.3 1.6.2 1.1 1.2Z"
                />
              </svg>
            </a>

            <span className="social-icon discord-icon" title="Discord: @dropemperor">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M19.8 5.2A18.5 18.5 0 0 0 15.2 4l-.6 1.2a17 17 0 0 0-5.2 0L8.8 4a18.5 18.5 0 0 0-4.6 1.2C1.3 9.4.5 13.5.9 17.5a18.7 18.7 0 0 0 5.7 2.9l1.2-2a12 12 0 0 1-1.9-.9l.5-.4a13.5 13.5 0 0 0 11.2 0l.5.4a12 12 0 0 1-1.9.9l1.2 2a18.7 18.7 0 0 0 5.7-2.9c.5-4.7-.8-8.8-3.3-12.3ZM8.7 14.8c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Zm6.6 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Z"
                />
              </svg>
            </span>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <FounderHeader />
        {children}
      </body>
    </html>
  );
}
