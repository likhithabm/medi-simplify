import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import Home from '@/pages/Home'
import Dashboard from '@/pages/Dashboard'
import UploadReport from '@/pages/UploadReport'
import UploadXRay from '@/pages/UploadXRay'
import MyReports from '@/pages/MyReports'
import ViewReport from '@/pages/ViewReport'
import ViewXRay from '@/pages/ViewXRay'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/upload-report" element={<UploadReport />} />
        <Route path="/upload-xray" element={<UploadXRay />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/report/:id" element={<ViewReport />} />
        <Route path="/xray/:id" element={<ViewXRay />} />
      </Routes>
      <Toaster />
    </Router>
  )
}

export default App
