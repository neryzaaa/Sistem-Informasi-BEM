import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { AppProvider, useApp } from './context/AppContext'
import AgendaPage from './pages/AgendaPage'
import AnggaranPage from './pages/AnggaranPage'
import AspirasiPage from './pages/AspirasiPage'
import DashboardPage from './pages/DashboardPage'
import DokumenAsetPage from './pages/DokumenAsetPage'
import LoginPage from './pages/LoginPage'
import LpjPage from './pages/LpjPage'
import NotifikasiPage from './pages/NotifikasiPage'
import ProgramKerjaPage from './pages/ProgramKerjaPage'
import ProposalPage from './pages/ProposalPage'

function AppRoutes() {
  const { isAuthenticated } = useApp()

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/" element={<DashboardPage />} />
        <Route path="/proker" element={<ProgramKerjaPage />} />
        <Route path="/proposal" element={<ProposalPage />} />
        <Route path="/anggaran" element={<AnggaranPage />} />
        <Route path="/lpj" element={<LpjPage />} />
        <Route path="/aspirasi" element={<AspirasiPage />} />
        <Route path="/agenda" element={<AgendaPage />} />
        <Route path="/notifikasi" element={<NotifikasiPage />} />
        <Route path="/dokumen-aset" element={<DokumenAsetPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  )
}
