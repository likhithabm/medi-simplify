import { Link, useLocation } from 'react-router-dom'
import { Activity, Home, Upload, FileText, Image } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <header className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Activity className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                MediSimplify
              </span>
            </Link>

            <nav className="flex items-center gap-2">
              <Link to="/">
                <Button
                  variant={isActive('/') ? 'default' : 'ghost'}
                  size="sm"
                  className="gap-2"
                >
                  <Home className="h-4 w-4" />
                  Home
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button
                  variant={isActive('/dashboard') ? 'default' : 'ghost'}
                  size="sm"
                  className="gap-2"
                >
                  <Activity className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              <Link to="/upload-report">
                <Button
                  variant={isActive('/upload-report') ? 'default' : 'ghost'}
                  size="sm"
                  className="gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Lab Report
                </Button>
              </Link>
              <Link to="/upload-xray">
                <Button
                  variant={isActive('/upload-xray') ? 'default' : 'ghost'}
                  size="sm"
                  className="gap-2"
                >
                  <Image className="h-4 w-4" />
                  X-Ray
                </Button>
              </Link>
              <Link to="/my-reports">
                <Button
                  variant={isActive('/my-reports') ? 'default' : 'ghost'}
                  size="sm"
                  className="gap-2"
                >
                  <Upload className="h-4 w-4" />
                  My Reports
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="bg-white border-t mt-16">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-gray-600">
            <p className="font-semibold mb-2">
              MediSimplify - Educational Medical Platform
            </p>
            <p className="text-xs">
              This platform provides educational information only and is not a substitute for professional medical advice.
              Always consult qualified healthcare providers for medical decisions.
            </p>
            <p className="text-xs mt-2 text-gray-500">
              © 2026 MediSimplify. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
