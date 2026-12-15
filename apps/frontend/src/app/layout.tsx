import { Geist_Mono, Noto_Sans_Arabic, Roboto } from "next/font/google"
import { NextIntlClientProvider } from "next-intl"
import { getLocale } from "next-intl/server"

import "./globals.css"
import { AppToolbar } from "@/components/app-toolbar"
import { ThemeProvider } from "@/components/theme-provider"
import { getDirection } from "@/i18n/config"
import { cn } from "@/lib/utils"

const roboto = Roboto({ subsets: ["latin"], variable: "--font-sans" })

// Roboto has no Arabic glyphs; this font is only downloaded when Arabic text is rendered.
const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
  preload: false,
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const locale = await getLocale()

  return (
    <html
      lang={locale}
      dir={getDirection(locale)}
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        roboto.variable,
        notoArabic.variable
      )}
    >
      <body>
        <NextIntlClientProvider>
          <ThemeProvider>
            <AppToolbar />
            {children}
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
