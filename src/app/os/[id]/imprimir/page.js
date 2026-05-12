'use client'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function ImprimirOSPage({ params }) {
  const { id } = params
  const searchParams = useSearchParams()
  const tipo = searchParams.get('tipo') // 'cliente' ou 'interna'
  
  const [os, setOs] = useState(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    // Buscar dados da OS pelo ID usando a API existente
    fetch(`/api/os?q=${id}`)
      .then(res => res.json())
      .then(data => {
        const found = data.find(o => o.id === parseInt(id))
        if (found) setOs(found)
        setLoading(false)
        // Disparar impressão automática assim que carregar
        setTimeout(() => window.print(), 500)
      })
      .catch(() => setLoading(false))
  }, [id])

  if (loading) return <div className="p-10 text-center font-mono">Carregando documento...</div>
  if (!os) return <div className="p-10 text-center font-mono text-red-600">OS não encontrada.</div>

  const isCliente = tipo === 'cliente'
  const subtotal = os.itens?.reduce((acc, it) => acc + (it.quantidade * it.valorUnit), 0) || 0
  const total = subtotal - (os.desconto || 0)

  return (
    <div className="bg-white text-black min-h-screen p-8 max-w-[210mm] mx-auto print:p-0 print:m-0" style={{ fontFamily: 'Arial, sans-serif' }}>
      
      {/* ── CABEÇALHO ── */}
      <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black uppercase">Chaparral Lubrificantes</h1>
          <p className="text-sm mt-1">Av. Exemplo, 123 - Centro | Tel: (11) 9999-9999</p>
          <p className="text-sm">CNPJ: 00.000.000/0001-00</p>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-bold">ORDEM DE SERVIÇO #{os.id}</h2>
          <p className="text-sm font-bold mt-1 uppercase">{isCliente ? 'Via do Cliente' : 'Guia Interna (Oficina)'}</p>
          <p className="text-sm mt-1">Data: {new Date(os.dataOs).toLocaleDateString('pt-BR')}</p>
        </div>
      </div>

      {/* ── DADOS DO CLIENTE E VEÍCULO ── */}
      <div className="grid grid-cols-2 gap-4 border border-black p-3 mb-6 text-sm">
        <div>
          <p><span className="font-bold">Cliente:</span> {os.veiculo?.cliente?.nome}</p>
          <p><span className="font-bold">CPF/CNPJ:</span> {os.veiculo?.cliente?.cpfCnpj || '—'}</p>
          <p><span className="font-bold">Telefone:</span> {os.veiculo?.cliente?.telefone || '—'}</p>
        </div>
        <div>
          <p><span className="font-bold">Veículo:</span> {os.veiculo?.modelo} {os.veiculo?.motor}</p>
          <p><span className="font-bold">Placa:</span> <span className="font-mono text-base font-bold">{os.veiculo?.placa}</span></p>
          <p><span className="font-bold">KM Atual:</span> {os.kmAtual ? `${os.kmAtual.toLocaleString('pt-BR')} km` : '—'} | <span className="font-bold">Próxima:</span> {os.kmProximo ? `${os.kmProximo.toLocaleString('pt-BR')} km` : '—'}</p>
        </div>
      </div>

      {/* ── DADOS TÉCNICOS (Apenas Interna) ── */}
      {!isCliente && (
        <div className="bg-slate-100 border border-black p-3 mb-6 text-sm font-bold flex gap-8">
          <p>Óleo Recomendado: ______________</p>
          <p>Capacidade: ______ L</p>
        </div>
      )}

      {/* ── ITENS (Produtos / Serviços) ── */}
      <h3 className="font-bold text-lg mb-2 uppercase border-b border-black pb-1">Produtos e Serviços</h3>
      <table className="w-full text-sm mb-6 border-collapse">
        <thead>
          <tr className="border-b-2 border-black">
            <th className="text-left py-2">Código/Ref</th>
            <th className="text-left py-2">Descrição</th>
            <th className="text-center py-2 w-16">Qtd</th>
            {isCliente && <th className="text-right py-2 w-24">V. Unit</th>}
            {isCliente && <th className="text-right py-2 w-28">Total</th>}
          </tr>
        </thead>
        <tbody>
          {os.itens?.map((it, i) => (
            <tr key={i} className="border-b border-slate-300">
              <td className="py-2 text-xs">{it.produto?.codigo || '—'}</td>
              <td className="py-2">{it.produto?.descricao}</td>
              <td className="py-2 text-center font-bold">{it.quantidade}</td>
              {isCliente && <td className="py-2 text-right">R$ {it.valorUnit?.toFixed(2)}</td>}
              {isCliente && <td className="py-2 text-right font-bold">R$ {(it.quantidade * it.valorUnit).toFixed(2)}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      {isCliente && (
        <div className="flex justify-end mb-8">
          <div className="border border-black p-4 w-64">
            <p className="flex justify-between text-sm mb-1"><span>Subtotal:</span> <span>R$ {subtotal.toFixed(2)}</span></p>
            {os.desconto > 0 && <p className="flex justify-between text-sm mb-1 text-red-600"><span>Desconto:</span> <span>- R$ {os.desconto.toFixed(2)}</span></p>}
            <p className="flex justify-between text-lg font-black mt-2 pt-2 border-t border-black"><span>Total:</span> <span>R$ {total.toFixed(2)}</span></p>
          </div>
        </div>
      )}

      {/* ── CHECKLIST (Apenas Interna) ── */}
      {!isCliente && (
        <div className="mb-8 page-break-inside-avoid">
          <h3 className="font-bold text-lg mb-2 uppercase border-b border-black pb-1">Checklist de Inspeção (Marque X)</h3>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm mt-3">
            {['Vazamento Motor', 'Vazamento Câmbio', 'Vareta Avariada', 'Borra no Motor', 'Correias Ressecadas', 'Filtro Ar Sujo', 'Filtro AC Sujo', 'Fluido Freio Vencido'].map(oc => (
              <div key={oc} className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-black shrink-0"></div>
                <span>{oc}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 border border-black p-2 h-20 text-xs text-slate-500">
            Observações do Mecânico:
          </div>
        </div>
      )}

      {/* ── ASSINATURAS E TERMOS ── */}
      <div className="mt-12 pt-8 border-t-2 border-black page-break-inside-avoid">
        {isCliente ? (
          <>
            <p className="text-xs text-justify mb-8 leading-relaxed">
              <strong>Autorização de Serviços:</strong> Autorizo a realização dos serviços e substituição das peças listadas acima neste veículo, conforme orçamento previamente aprovado. Declaro estar ciente das condições descritas e dou aceite aos termos estabelecidos, conforme o Código de Defesa do Consumidor (Lei nº 8.078/1990).
            </p>
            <div className="grid grid-cols-2 gap-12">
              <div className="text-center">
                <div className="border-b border-black mb-2 h-8"></div>
                <p className="text-sm font-bold uppercase">Chaparral Lubrificantes</p>
              </div>
              <div className="text-center">
                <div className="border-b border-black mb-2 h-8"></div>
                <p className="text-sm font-bold uppercase">{os.veiculo?.cliente?.nome}</p>
                <p className="text-xs mt-1">Assinatura do Cliente / Responsável</p>
              </div>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-3 gap-8">
            <div className="text-center">
              <div className="border-b border-black mb-2 h-8"></div>
              <p className="text-sm font-bold uppercase">Separado Por (Estoque)</p>
            </div>
            <div className="text-center">
              <div className="border-b border-black mb-2 h-8"></div>
              <p className="text-sm font-bold uppercase">Conferido Por (Logística)</p>
            </div>
            <div className="text-center">
              <div className="border-b border-black mb-2 h-8"></div>
              <p className="text-sm font-bold uppercase">Executado Por (Mecânico)</p>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        @media print {
          body { background: white; }
          .page-break-inside-avoid { break-inside: avoid; }
        }
      `}</style>
    </div>
  )
}
