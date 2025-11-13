"use client"


import { useState } from "react"
import Header from "@/components/Header"
import Sidebar from "@/components/Sidebar"

export default function Layout({ children }) {
  const [open, setOpen] = useState(false)

  function toggleSidebar() {
    setOpen((v) => !v)
  }

  return (
    <div className="h-screen bg-slate-50 flex flex-col">
      <Header onToggleSidebar={toggleSidebar} />

      {/* Wrapper para sidebar e conteúdo, ocupa só o espaço abaixo do header */}
      <div className="flex flex-1 min-h-0 h-0">
        {/* Sidebar SEM scroll, sempre visível */}
        <Sidebar open={open} onClose={() => setOpen(false)} />

        {/* Main com scroll vertical, sidebar nunca rola */}
        <main className="flex-1 flex flex-col min-h-0 h-full overflow-y-auto">
          <div className="flex-1 flex flex-col w-full justify-stretch items-stretch min-h-0 h-full">
            {/* Main Content */}
            <div className="bg-white shadow-sm border border-slate-200 p-6 lg:p-8 flex flex-col flex-1 h-full min-h-0">
              {children}
            </div>
          </div>
        </main>
      </div>

      {/* Overlay for mobile sidebar */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-30 backdrop-blur-sm transition-opacity"
          onClick={() => setOpen(false)}
          aria-label="Fechar menu"
        />
      )}
    </div>
  )
}
