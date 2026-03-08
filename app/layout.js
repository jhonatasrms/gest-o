export const metadata = {
  title: 'Wohtech PDV',
  description: 'Sistema de Ponto de Venda e Gestão Financeira',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, padding: 0, background: '#09090b' }}>
        {children}
      </body>
    </html>
  )
}
