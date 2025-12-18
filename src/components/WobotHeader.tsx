import { Link } from '@tanstack/react-router'
import {
  BarChart3,
  Building2,
  Camera,
  Home,
  Menu,
  MessageSquare,
  Rocket,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { ThemeToggle } from './ThemeToggle'

export default function WobotHeader() {
  const [isOpen, setIsOpen] = useState(false)

  const navItems = [
    { to: '/', icon: <Home size={20} />, label: 'Dashboard' },
    { to: '/pilot', icon: <Rocket size={20} />, label: 'Pilot Setup' },
    // { to: '/cameras', icon: <Camera size={20} />, label: 'Cameras' },
    // { to: '/analytics', icon: <BarChart3 size={20} />, label: 'Analytics' },
    // { to: '/messages', icon: <MessageSquare size={20} />, label: 'Messages' },
    // { to: '/account', icon: <Building2 size={20} />, label: 'Account' },
  ]

  return (
    <>
      <header className="px-6 py-4 flex items-center justify-between bg-background border-b sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsOpen(true)}
            className="p-2 hover:bg-accent rounded-lg transition-colors lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
          <Link to="/" className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">W</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Wobot Pilot</h1>
              <p className="text-[10px] text-muted-foreground -mt-0.5">
                Camera Onboarding Platform
              </p>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              activeProps={{
                className:
                  'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-primary bg-primary/10',
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-xs font-medium text-primary">JS</span>
            </div>
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium">John Smith</p>
              <p className="text-xs text-muted-foreground">ABC Food Manufacturing</p>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-80 bg-background border-r shadow-xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col lg:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">W</span>
            </div>
            <h2 className="text-lg font-bold">Wobot Pilot</h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-accent rounded-lg transition-colors"
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors mb-1 text-muted-foreground"
              activeProps={{
                className:
                  'flex items-center gap-3 p-3 rounded-lg bg-primary/10 text-primary transition-colors mb-1',
              }}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-medium text-primary">JS</span>
            </div>
            <div>
              <p className="font-medium">John Smith</p>
              <p className="text-xs text-muted-foreground">
                ABC Food Manufacturing
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
