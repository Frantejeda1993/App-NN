import { Plus, ReceiptText, ShoppingCart, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useProjectPurchases } from '@/features/quotes/useProjectPurchases'
import { PurchasesDialog } from './PurchasesDialog'
import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/form'
import { useMovements } from '@/data/hooks'
import { formatEuros } from '@/domain/money'
import { projectAmount, touchesProject } from '@/domain/wallet'
import { MovementRow } from './MovementRow'
import { useWalletNames } from './useWalletNames'
import { Loading } from '@/components/ui/loading'

/**
 * Plata del proyecto: ingresos, gastos (pagados y pendientes de pago) y lo que
 * todavía falta comprar de la lista de compras del presupuesto aceptado.
 */
export function ProjectMovements({
  projectId,
  estimatedCostCents,
  closed = true,
}: {
  projectId: string
  estimatedCostCents: number | null
  /** Proyecto cerrado (finalizado…): su ganancia ya se repartió; si no, es estimada. */
  closed?: boolean
}) {
  const movements = useMovements()
  const names = useWalletNames()
  const purchases = useProjectPurchases(projectId)
  const [registering, setRegistering] = useState(false)
  const list = useMemo(
    () => (movements ?? []).filter((m) => !m.deleted && touchesProject(m, projectId)),
    [movements, projectId],
  )

  const totals = useMemo(() => {
    let cobrado = 0
    let gastado = 0
    let pendiente = 0
    for (const m of list) {
      const amt = projectAmount(m, projectId)
      if (m.type === 'cobro') cobrado += amt
      else if (m.type === 'gasto_proyecto') {
        if (m.status === 'pendiente_pago') pendiente += amt
        else gastado += amt
      }
    }
    return { cobrado, gastado, pendiente }
  }, [list, projectId])

  const link = (tipo: string) => `/billetera/nuevo?tipo=${tipo}&proyecto=${encodeURIComponent(projectId)}&volver=proyecto`
  const real = totals.gastado + totals.pendiente
  const toBuy = (purchases?.pending ?? []).reduce((s, p) => s + p.amountCents, 0)
  const income = list.filter((m) => m.type === 'cobro')
  const expenses = list.filter((m) => m.type !== 'cobro')

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold">
          <Wallet className="size-4" aria-hidden /> Cobros y gastos
        </h2>
        <div className="flex gap-2">
          <Link to={link('cobro')} className={buttonVariants({ size: 'sm' })}>
            <Plus /> Registrar cobro
          </Link>
          <Link to={link('gasto_proyecto')} className={buttonVariants({ size: 'sm', variant: 'outline' })}>
            <Plus /> Registrar gasto
          </Link>
        </div>
      </div>

      <dl aria-label="Totales del proyecto" className="mb-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3 lg:grid-cols-6">
        <Total label="Cobrado" cents={totals.cobrado} />
        <Total label="Gastado" cents={totals.gastado} />
        <Total label="Gastos pendientes de pago" cents={totals.pendiente} />
        <Total label="Falta comprar" cents={toBuy} />
        <Total label={closed ? 'Ganancia' : 'Ganancia estimada'} cents={totals.cobrado - real} />
        <div>
          <dt className="text-muted-foreground">Estimado vs. real</dt>
          <dd className="tabular-nums">
            {estimatedCostCents !== null ? (
              <span className={real > estimatedCostCents ? 'text-destructive' : ''}>
                {formatEuros(real)} / {formatEuros(estimatedCostCents)}
                {/* No solo en rojo: en alto contraste o para quien no distingue colores, el color no alcanza. */}
                {real > estimatedCostCents && ' (excedido)'}
              </span>
            ) : (
              '—'
            )}
          </dd>
        </div>
      </dl>

      {!movements || names.loading ? (
        <Loading />
      ) : (
        <div className="flex flex-col gap-4">
          <section aria-labelledby="pm-income">
            <h3 id="pm-income" className="mb-1 text-sm font-medium">
              Ingresos <span className="font-normal text-muted-foreground">· {formatEuros(totals.cobrado)}</span>
            </h3>
            {income.length === 0 ? (
              <p className="text-sm text-muted-foreground">Todavía no hay cobros.</p>
            ) : (
              <ul aria-label="Ingresos del proyecto" className="-mx-4 flex flex-col divide-y divide-border md:-mx-5">
                {income.map((m) => (
                  <MovementRow key={m.id} m={m} summary={names.summary(m)} amountCents={projectAmount(m, projectId)} />
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="pm-expenses">
            <h3 id="pm-expenses" className="mb-1 text-sm font-medium">
              Gastos <span className="font-normal text-muted-foreground">· {formatEuros(real)}</span>
            </h3>
            {expenses.length === 0 ? (
              <p className="text-sm text-muted-foreground">Todavía no hay gastos.</p>
            ) : (
              <ul aria-label="Gastos del proyecto" className="-mx-4 flex flex-col divide-y divide-border md:-mx-5">
                {expenses.map((m) => (
                  <MovementRow key={m.id} m={m} summary={names.summary(m)} amountCents={projectAmount(m, projectId)} />
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="pm-tobuy">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <h3 id="pm-tobuy" className="flex items-center gap-1.5 text-sm font-medium">
                <ShoppingCart className="size-4" aria-hidden /> Pendiente de comprar{' '}
                <span className="font-normal text-muted-foreground">· {formatEuros(toBuy)}</span>
              </h3>
              {purchases && purchases.pending.some((p) => p.amountCents > 0) && (
                <Button size="sm" variant="outline" onClick={() => setRegistering(true)}>
                  <ReceiptText /> Registrar como gastos
                </Button>
              )}
            </div>
            {purchases === undefined ? (
              <Loading />
            ) : !purchases.quote ? (
              <p className="text-sm text-muted-foreground">Sin presupuesto aceptado: no hay lista de compras.</p>
            ) : purchases.pending.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Ya se compró todo lo de la{' '}
                <Link to={`/presupuestos/${purchases.quote.id}`} className="text-primary hover:underline">
                  lista de compras
                </Link>
                .
              </p>
            ) : (
              <ul aria-label="Pendiente de comprar" className="flex flex-col divide-y divide-border text-sm">
                {purchases.pending.map((p) => (
                  <li key={p.key} className="flex items-center justify-between gap-2 py-1.5">
                    <span className="min-w-0 truncate">
                      {p.name}
                      <span className="text-xs text-muted-foreground">
                        {' '}
                        · {p.supplier}
                        {p.qtyLabel && ` · ${p.qtyLabel}`}
                      </span>
                    </span>
                    <span className="tabular-nums text-muted-foreground">{p.amountCents > 0 ? formatEuros(p.amountCents) : 'Sin precio'}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
      {registering && purchases && (
        <PurchasesDialog
          open
          title="Registrar compras como gastos"
          projectId={projectId}
          quote={purchases.quote}
          pending={purchases.pending}
          onClose={() => setRegistering(false)}
        />
      )}
    </Card>
  )
}

function Total({ label, cents }: { label: string; cents: number }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums font-medium">{formatEuros(cents)}</dd>
    </div>
  )
}
