import { IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import { ThemeProvider } from "@/components/desktop/ThemeProvider";
import { I18nProvider } from "@/lib/i18n";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

// Editorial display serif — used selectively for headlines & financial figures.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata = {
  title: "Finvera — Personal Finance App",
  description: "A premium personal finance and bookkeeping application. Track expenses, analyze your financial health, and achieve your goals.",
  icons: {
    icon: [
      { url: '/image/favicon.png', type: 'image/png' },
    ],
    shortcut: '/image/favicon.png',
    apple: '/image/icon.png',
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('finvera_theme');var d=t==='dark'||(t!=='light'&&(t==='system'||!t)&&!window.matchMedia('(prefers-color-scheme: light)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${ibmPlexSans.variable} ${instrumentSerif.variable} antialiased`}>
        <ThemeProvider>
          <I18nProvider>
            <ToastProvider>
              {children}
            </ToastProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
