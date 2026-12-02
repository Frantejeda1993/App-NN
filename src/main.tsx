import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createHashRouter } from 'react-router-dom'
import { AppRoutes } from './App'
import { AuthProvider } from './auth/AuthProvider'
import { createFirebaseAuthService } from './auth/firebaseAuthService'
import { DataProvider } from './data/DataProvider'
import { createFirestoreDataApi } from './data/firestoreApi'
import { getFirebase, missingFirebaseEnv } from './lib/firebase'
import { isFramed } from './lib/frameGuard'
import './index.css'

const root = createRoot(document.getElementById('root')!)

if (isFramed()) {
  // Dentro de otra página: no se inicia Firebase ni se muestra el login.
  root.render(
    <div style={{ padding: 24, fontFamily: 'system-ui' }}>
      <p>
        Por seguridad, Taller NN no se puede usar dentro de otra página.{' '}
        <a href={window.location.href} target="_blank" rel="noopener noreferrer">
          Abrir en una pestaña nueva
        </a>
      </p>
    </div>,
  )
} else if (missingFirebaseEnv.length > 0) {
  root.render(
    <div style={{ padding: 24, fontFamily: 'system-ui' }}>
      <h1>Falta la configuración de Firebase</h1>
      <p>Definí estas variables en .env.local (ver .env.example): {missingFirebaseEnv.join(', ')}</p>
    </div>,
  )
} else {
  const authService = createFirebaseAuthService()
  const dataApi = createFirestoreDataApi(getFirebase().db)
  // HashRouter (GitHub Pages no sabe resolver rutas de una SPA) en su versión
  // "data router": permite avisar antes de salir con cambios sin guardar.
  const router = createHashRouter([{ path: '*', element: <AppRoutes /> }])
  root.render(
    <StrictMode>
      <AuthProvider service={authService}>
        <DataProvider api={dataApi}>
          <RouterProvider router={router} />
        </DataProvider>
      </AuthProvider>
    </StrictMode>,
  )
}
