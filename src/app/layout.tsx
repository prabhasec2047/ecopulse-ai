import type { Metadata } from 'next'
import { Inter, Geist } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/shared/ThemeProvider'
import { Toaster } from '@/components/ui/toaster'
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'EcoPulse AI – Carbon Twin Platform',
  description: 'Your AI-powered digital carbon twin. Understand, track, and reduce your environmental impact.',
  keywords: ['carbon footprint', 'sustainability', 'AI', 'climate', 'eco'],
  authors: [{ name: 'EcoPulse AI' }],
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("font-sans", geist.variable)}>
      <body className={inter.className}>
<ThemeProvider
  attribute="class"
  defaultTheme="system"
  enableSystem
>          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}