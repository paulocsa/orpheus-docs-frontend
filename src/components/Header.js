"use client"
import { Bell, Settings, ChevronDown } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation";

function Header({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const userDisplay = user?.email?.split("@")[0] || "Usuário";
  const userEmail = user?.email || "colaborador@empresa.com";
  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 shadow-sm">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        {/* Left Section - Logo & Search */}
        <div className="flex items-center gap-6 flex-1">
          {/* Mobile Menu Button */}
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Right Section - Actions */}
        <div className="flex items-center gap-2">
          {/**
          // Notificações
          <div className="relative group">
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors relative">
              <Bell size={20} className="text-slate-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            // Notification Dropdown
            <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
              <div className="p-4 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">Notificações</h3>
                  <span className="text-xs text-blue-600 font-medium cursor-pointer hover:text-blue-700">
                    Marcar como lidas
                  </span>
                </div>
              </div>
              <div className="max-h-80 overflow-y-auto">
                <div className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 transition-colors">
                  <div className="flex gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-900 font-medium">Novo projeto compartilhado</p>
                      <p className="text-xs text-slate-500 mt-0.5">Maria Silva compartilhou \"Dashboard Analytics\"</p>
                      <p className="text-xs text-slate-400 mt-1">Há 5 minutos</p>
                    </div>
                  </div>
                </div>
                <div className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 transition-colors">
                  <div className="flex gap-3">
                    <div className="w-2 h-2 bg-slate-300 rounded-full mt-1.5 flex-shrink-0"></div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-900 font-medium">Membro adicionado à equipe</p>
                      <p className="text-xs text-slate-500 mt-0.5">João Santos entrou na equipe de desenvolvimento</p>
                      <p className="text-xs text-slate-400 mt-1">Há 2 horas</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-3 text-center border-t border-slate-100">
                <button className="text-sm text-blue-600 font-medium hover:text-blue-700">Ver todas</button>
              </div>
            </div>
          </div>

          // Configurações
          <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <Settings size={20} className="text-slate-600" />
          </button>
          */}

          {/* Divider */}
          <div className="h-8 w-px bg-slate-200 mx-1"></div>

          {/* User Profile Dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-2 px-3 py-2 hover:bg-slate-100 rounded-lg transition-colors">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-semibold text-sm shadow-sm">
                {userDisplay.charAt(0).toUpperCase()}
              </div>
              <div className="text-left hidden lg:block">
                <p className="text-sm font-medium text-slate-900">{userDisplay}</p>
                <p className="text-xs text-slate-500">{userEmail}</p>
              </div>
              <ChevronDown size={16} className="text-slate-400 hidden lg:block" />
            </button>
            {/* User Dropdown */}
            <div className="absolute top-full right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
              <div className="p-3 border-b border-slate-100">
                <p className="text-sm font-medium text-slate-900">{userDisplay}</p>
                <p className="text-xs text-slate-500 mt-0.5">{userEmail}</p>
              </div>
              <div className="py-2">
                <button className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                  Meu Perfil
                </button>
                <button className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                  Configurações
                </button>
                <button className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                  Ajuda & Suporte
                </button>
              </div>
              <div className="py-2 border-t border-slate-100">
                <button
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
                  onClick={() => {
                    logout && logout();
                    router.push("/login");
                  }}
                >
                  Sair
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header;
