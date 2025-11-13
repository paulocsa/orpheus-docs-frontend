"use client"


import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import Link from "next/link"
import { LayoutDashboard, FolderKanban, BarChart3, Settings, Users, ChevronRight, X } from "lucide-react"


export default function Sidebar({ open, onClose }) {
    // Simulação de dados do usuário (substitua por contexto real se desejar)
    let usuario = {
      nome: "Administrador",
      email: "admin@apaecajati.org.br",
      ultimoAcesso: null,
      ambiente: "Produção"
    };
    // Tenta pegar do localStorage (ou contexto real futuramente)
    if (typeof window !== "undefined") {
      const nome = localStorage.getItem("user_nome");
      const email = localStorage.getItem("user_email");
      const ultimoAcesso = localStorage.getItem("user_ultimoAcesso");
      if (nome) usuario.nome = nome;
      if (email) usuario.email = email;
      if (ultimoAcesso) usuario.ultimoAcesso = ultimoAcesso;
      else usuario.ultimoAcesso = new Date().toLocaleString("pt-BR");
    }
  // Apenas design, sem lógica de autenticação
  const [expandedMenu, setExpandedMenu] = useState(null)
  const { user } = useAuth() || {};

  const toggleMenu = (menu) => {
    setExpandedMenu(expandedMenu === menu ? null : menu)
  }

  // Menu fixo para exibição
  const menuItems = [
    {
      label: "Documentos",
      href: "/documentos",
      icon: FolderKanban,
      submenu: null,
    },
    // Adicione outros menus se desejar
  ];

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`
          hidden lg:flex
          flex-col
          w-72
          h-full
          bg-white
          text-slate-900
          border-r border-slate-200
          overflow-hidden
          select-none
        `}
        style={{ overscrollBehavior: "none" }}
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center font-bold text-white">
                O
              </div>
              <div>
                <h1 className="font-bold text-lg text-slate-900">Orpheus Docs</h1>
                <p className="text-xs text-slate-500">Gestão de Documentos</p>
              </div>
            </div>
            {/* Close button for mobile */}
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="Fechar menu"
            >
              <X size={20} className="text-slate-400" />
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="p-4 border-b border-slate-200">
          <button className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
            <span>+</span>
            <span>Novo Documento</span>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 overflow-hidden">
          <div className="space-y-1">
            {menuItems.map((item, index) => {
              const Icon = item.icon
              const isExpanded = expandedMenu === index
              const isActive = false // Sem lógica de rota ativa

              return (
                <div key={index}>
                  {item.submenu ? (
                    <button
                      onClick={() => toggleMenu(index)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                        isExpanded
                          ? "bg-slate-100 text-slate-900"
                          : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          size={20}
                          className={isExpanded ? "text-blue-600" : "text-slate-400 group-hover:text-blue-600"}
                        />
                        <span className="text-sm font-medium">{item.label}</span>
                      </div>
                      <ChevronRight
                        size={16}
                        className={`transition-transform duration-200 text-slate-400 ${isExpanded ? "rotate-90" : ""}`}
                      />
                    </button>
                  ) : (
                    <Link
                      href={item.href || "#"}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                        isActive
                          ? "bg-slate-100 text-slate-900"
                          : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Icon
                        size={20}
                        className={isActive ? "text-blue-600" : "text-slate-400 group-hover:text-blue-600"}
                      />
                      <span className="text-sm font-medium">{item.label}</span>
                    </Link>
                  )}

                  {/* Submenu Items */}
                  {item.submenu && isExpanded && (
                    <div className="mt-1 ml-4 space-y-1 pl-4 border-l-2 border-slate-200">
                      {item.submenu.map((subitem, subindex) => (
                        <Link
                          key={subindex}
                          href={subitem.href}
                          className="block px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all duration-200"
                        >
                          {subitem.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </nav>

        {/* Footer Section */}
        <div className="p-4 border-t border-slate-200 space-y-3 bg-slate-50">
          {/* Informações do usuário e sistema */}
          <div className="px-3 py-3 bg-white rounded-lg border border-slate-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-blue-700">Orpheus Docs</span>
              <span className="text-xs text-slate-400">v2.5</span>
            </div>
            <p className="text-xs text-slate-500 mb-1">Ambiente: <span className="font-semibold text-slate-700">Produção</span></p>
            <p className="text-xs text-slate-500 mb-1">Usuário: <span className="font-semibold text-slate-700">{user?.email || "-"}</span></p>
            <p className="text-xs text-slate-500 mb-1">ID: <span className="font-semibold text-slate-700">{user?.id || "-"}</span></p>
            <p className="text-xs text-slate-500">Último acesso: <span className="font-semibold text-slate-700">{user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString("pt-BR") : "-"}</span></p>
          </div>

          {/* Suporte/Contato */}
          <button
            type="button"
            className="w-full block px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg text-sm font-medium text-center transition-all cursor-default"
            disabled
          >
            Suporte Técnico
          </button>

          {/* Footer Text */}
          <p className="text-xs text-slate-400 text-center">© 2025 Orpheus Docs. Gestão Inteligente de Documentos.</p>
        </div>
      </aside>
    </>
  )
}
