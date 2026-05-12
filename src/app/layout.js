import './globals.css'

export const metadata = {
  title: 'Chaparral OS — Sistema de Ordem de Serviço',
  description: 'Sistema de gestão para Chaparral Lubrificantes — Ordens de serviço, clientes, veículos e produtos.',
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⚙️</text></svg>',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
