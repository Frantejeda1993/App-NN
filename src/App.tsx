import { Loader2 } from 'lucide-react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { AppShell } from '@/components/layout/AppShell'
import { CalendarPage } from '@/features/calendar/CalendarPage'
import { CatalogPage } from '@/features/catalog/CatalogPage'
import { TemplateEditorPage } from '@/features/catalog/TemplateEditorPage'
import { ClientDetailPage } from '@/features/clients/ClientDetailPage'
import { ClientNewPage } from '@/features/clients/ClientNewPage'
import { ClientsListPage } from '@/features/clients/ClientsListPage'
import { ProjectDetailPage } from '@/features/projects/ProjectDetailPage'
import { ProjectNewPage } from '@/features/projects/ProjectNewPage'
import { ProjectsListPage } from '@/features/projects/ProjectsListPage'
import { QuoteEditorPage } from '@/features/quotes/QuoteEditorPage'
import { QuotesListPage } from '@/features/quotes/QuotesListPage'
import { GeneralExpenseFormPage } from '@/features/wallet/GeneralExpenseFormPage'
import { MovementDetailPage } from '@/features/wallet/MovementDetailPage'
import { MovementNewPage } from '@/features/wallet/MovementNewPage'
import { WalletPage } from '@/features/wallet/WalletPage'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { useSystemThemeSync } from '@/lib/theme'

export function AppRoutes() {
  const { status } = useAuth()
  // «Automático» sigue al sistema también si cambia con la app abierta.
  useSystemThemeSync()

  if (status === 'loading') {
    return (
      <div className="grid min-h-dvh place-items-center" aria-busy="true">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-label="Cargando" />
      </div>
    )
  }

  if (status !== 'member') return <LoginPage />

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="calendario" element={<CalendarPage />} />
        <Route path="clientes" element={<ClientsListPage />} />
        <Route path="clientes/nuevo" element={<ClientNewPage />} />
        <Route path="clientes/:id" element={<ClientDetailPage />} />
        <Route path="proyectos" element={<ProjectsListPage />} />
        <Route path="proyectos/nuevo" element={<ProjectNewPage />} />
        <Route path="proyectos/:id" element={<ProjectDetailPage />} />
        <Route path="billetera" element={<WalletPage />} />
        <Route path="billetera/nuevo" element={<MovementNewPage />} />
        <Route path="billetera/movimientos/:id" element={<MovementDetailPage />} />
        <Route path="billetera/gastos/nuevo" element={<GeneralExpenseFormPage />} />
        <Route path="billetera/gastos/:id" element={<GeneralExpenseFormPage />} />
        <Route path="presupuestos" element={<QuotesListPage />} />
        <Route path="presupuestos/:id" element={<QuoteEditorPage />} />
        <Route path="catalogo" element={<CatalogPage />} />
        <Route path="catalogo/plantillas/nueva" element={<TemplateEditorPage />} />
        <Route path="catalogo/plantillas/:id" element={<TemplateEditorPage />} />
        <Route path="ajustes" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
