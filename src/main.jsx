import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import './index.css'
import './api/interceptor.js'

import App from './routes/App.jsx'
import Dashboard from './routes/Dashboard'
import Leaderboard from './routes/Leaderboard'
import Responses from './routes/Responses'
import Admin from './routes/Admin'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'leaderboard', element: <Leaderboard /> },
      { path: 'responses', element: <Responses /> },
      { path: 'admin', element: <Admin /> },
    ],
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router}>
    </RouterProvider>
  </StrictMode>
)
