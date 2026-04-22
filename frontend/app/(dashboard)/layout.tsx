"use client"

import React, { useEffect, useState, useRef } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuthStore } from "@/lib/store"
import Link from "next/link"
import { 
  BarChart3, Layers, Users, CheckSquare, 
  LogOut, Menu, X, 
  ShieldAlert, Sparkles, Code2, LayoutGrid, Bell, Bot, MessageSquare
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import NetinfoLogo from "@/components/layout/NetinfoLogo"
import NotificationPanel from "@/components/layout/NotificationPanel"
import { useAppData } from "@/context/AppDataContext"
import ChatInterface from "@/components/communication/ChatInterface"

const agentsList = [
  { id: "risque", name: "Agent Risque", icon: ShieldAlert, color: "text-rose-500" },
  { id: "innovation", name: "Agent Innovation", icon: Sparkles, color: "text-teal-500" },
  { id: "code-review", name: "Code Review", icon: Code2, color: "text-blue-500" },
  { id: "planning", name: "Agent Planning", icon: CheckSquare, color: "text-purple-500" }
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { token, user, logout } = useAuthStore()
  const { appData } = useAppData()
  const router = useRouter()
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
    if (!token) {
      router.push("/login")
    }
  }, [token, router])

  useEffect(() => {
    if (!mounted || !token || !user) return

    const role = user.role
    const isManagerRole = role === "PROJECT_MANAGER" || role === "PRODUCT_OWNER" || role === "chef_projet"
    const isTeamLeadRole = role === "TEAM_LEAD" || role === "team_lead"
    const isDeveloperRole = role === "developpeur" || role === "DEVELOPER"
    const isClientRole = role === "client" || role === "CLIENT"

    const isManagerPath = pathname === "/dashboard" || pathname === "/projects" || pathname === "/team" || pathname === "/calendar" || pathname === "/specifications" || pathname === "/veille-tech" || pathname === "/ai-insights" || pathname === "/tasks" || pathname.startsWith("/projects/")
    const isTeamLeadPath = pathname === "/team-lead-dashboard"
    const isDeveloperPath = pathname === "/developer-dashboard"
    const isClientPath = pathname === "/client-dashboard"

    if (isManagerPath && !isManagerRole) {
      if (isTeamLeadRole) router.replace("/team-lead-dashboard")
      else if (isDeveloperRole) router.replace("/developer-dashboard")
      else if (isClientRole) router.replace("/client-dashboard")
      else router.replace("/login")
      return
    }

    if (isTeamLeadPath && !isTeamLeadRole) {
      if (isManagerRole) router.replace("/dashboard")
      else if (isDeveloperRole) router.replace("/developer-dashboard")
      else if (isClientRole) router.replace("/client-dashboard")
      else router.replace("/login")
      return
    }

    if (isDeveloperPath && !isDeveloperRole) {
      if (isManagerRole) router.replace("/dashboard")
      else if (isTeamLeadRole) router.replace("/team-lead-dashboard")
      else if (isClientRole) router.replace("/client-dashboard")
      else router.replace("/login")
      return
    }

    if (isClientPath && !isClientRole) {
      if (isManagerRole) router.replace("/dashboard")
      else if (isTeamLeadRole) router.replace("/team-lead-dashboard")
      else if (isDeveloperRole) router.replace("/developer-dashboard")
      else router.replace("/login")
    }
  }, [mounted, token, user, pathname, router])

  // Handle click outside for notifications
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  if (!mounted || !token) return null

  const isManager = user?.role === "PROJECT_MANAGER" || user?.role === "PRODUCT_OWNER" || user?.role === "chef_projet"
  const isTeamLead = user?.role === "TEAM_LEAD" || user?.role === "team_lead"
  const isDeveloper = user?.role === "developpeur" || user?.role === "DEVELOPER"

  const currentUserId = isManager ? "manager1" : isTeamLead ? "m1" : (user?.id || "")

  const navLinks = isManager
    ? [
        { name: "Dashboard", href: "/dashboard", icon: <BarChart3 size={20} /> },
        { name: "Projets", href: "/projects", icon: <Layers size={20} /> },
        { name: "Équipe", href: "/team", icon: <Users size={20} /> },
        { name: "Messages", href: "/messages", icon: <MessageSquare size={20} />, badge: true },
        { name: "Tâches", href: "/tasks", icon: <CheckSquare size={20} /> },
      ]
    : isTeamLead
      ? [
          { name: "Dashboard", href: "/team-lead-dashboard", icon: <BarChart3 size={20} /> },
          { name: "Mon Équipe", href: "/team", icon: <Users size={20} /> },
          { name: "Messages", href: "/messages", icon: <MessageSquare size={20} />, badge: true },
          { name: "Tâches", href: "/tasks", icon: <CheckSquare size={20} /> },
          { name: "Projets", href: "/projects", icon: <Layers size={20} /> },
        ]
      : [
          { name: "Dashboard", href: "/developer-dashboard", icon: <BarChart3 size={20} /> },
          { name: "Mes Tâches", href: "/tasks", icon: <CheckSquare size={20} /> },
          { name: "Messages", href: "/messages", icon: <MessageSquare size={20} />, badge: true },
        ]

  const unreadNotifsCount = appData.notifications.filter(n => n.pour === currentUserId && !n.lu).length
  const unreadMsgsCount = appData.messages.filter(m => m.a === currentUserId && !m.lu).length

  return (
    <div className={`flex h-screen bg-[#F8FAFC] text-[#0F172A] font-sans overflow-hidden`}>
      
      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 lg:relative lg:flex transition-all duration-300 ease-in-out bg-[#0F172A] w-[240px]
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full w-full">
          {/* Logo */}
          <NetinfoLogo />

          {/* Navigation */}
          <nav className="flex-1 px-4 py-8 space-y-10 overflow-y-auto no-scrollbar">
            <div>
              <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-6">Menu Principal</p>
              <div className="space-y-1.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all duration-200 relative
                      ${pathname === link.href
                        ? "bg-[#1E293B] text-[#06B6D4] border-l-4 border-[#06B6D4] rounded-l-none"
                        : "text-slate-400 hover:text-white hover:bg-[#1E293B]/50"
                      }`}
                  >
                    <span className="shrink-0">{link.icon}</span>
                    <span className="text-[13px]">{link.name}</span>
                    {link.badge && unreadMsgsCount > 0 && (
                      <span className="absolute right-4 size-5 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-[#0F172A]">
                        {unreadMsgsCount}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              {isManager && (
                <>
                  <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-6">Intelligence IA</p>
                  <div className="space-y-1.5">
                    <Link
                      href="/ai-insights"
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all duration-200
                        ${pathname === "/ai-insights"
                          ? "bg-[#1E293B] text-[#06B6D4] border-l-4 border-[#06B6D4] rounded-l-none"
                          : "text-slate-400 hover:text-white hover:bg-[#1E293B]/50"
                        }`}
                    >
                      <LayoutGrid size={20} />
                      <span className="text-[13px]">Tous les Agents</span>
                    </Link>
                    
                    {agentsList.map((agent) => (
                      <Link
                        key={agent.id}
                        href={`/ai-insights?agent=${agent.id}`}
                        className="flex items-center gap-3 px-4 py-2.5 text-[12px] font-medium text-slate-400 hover:text-white transition-colors group"
                      >
                        <agent.icon size={16} className={`${agent.color} opacity-70 group-hover:opacity-100`} />
                        <span>{agent.name}</span>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </nav>

          {/* User Profile Section at bottom */}
          <div className="p-4 border-t border-[#1E293B]">
            <div className="flex items-center gap-3 p-2">
              <div className="size-9 rounded-full bg-[#06B6D4] flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-cyan-900/20">
                {isManager ? "SC" : isTeamLead ? "AB" : "U"}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-white truncate">
                  {isManager ? "Samia Chelbi" : isTeamLead ? "Aziz Benrejeb" : user?.full_name}
                </p>
                <div className="inline-block px-2 py-0.5 bg-[#06B6D4]/10 text-[#06B6D4] text-[9px] font-black uppercase rounded-full tracking-wider mt-0.5">
                  {isManager ? "Chef de Projet" : isTeamLead ? "Team Lead" : isDeveloper ? "Développeur" : "Client"}
                </div>
              </div>
            </div>
            <button
              onClick={() => { logout(); router.push("/login") }}
              className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-rose-500/30 text-rose-500 text-xs font-bold hover:bg-rose-500 hover:text-white transition-all transform active:scale-95"
            >
              <LogOut size={16} /> 
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Navbar */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 text-slate-500">
              <Menu size={24} />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => setNotifOpen(!notifOpen)}
                className="p-2.5 bg-slate-50 rounded-xl relative hover:bg-slate-100 transition-all text-slate-500"
              >
                <Bell size={20} />
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-1 -right-1 size-5 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white ring-1 ring-rose-500/20">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} currentUserId={currentUserId} />}
              </AnimatePresence>
            </div>
            <div className="size-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shadow-sm">
              <div className="size-full bg-gradient-to-br from-[#06B6D4] to-indigo-500 flex items-center justify-center text-white text-sm font-bold">
                {isManager ? "SC" : isTeamLead ? "AZ" : "AM"}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-[#F8FAFC] custom-scrollbar">
          <div className="p-8 max-w-[1600px] mx-auto animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

function FloatingChat() {
  const [open, setOpen] = useState(false)
  
  return (
    <div className="relative">
      <AnimatePresence>
        {open && (
           <motion.div
             initial={{ opacity: 0, y: 20, scale: 0.9 }}
             animate={{ opacity: 1, y: 0, scale: 1 }}
             exit={{ opacity: 0, y: 20, scale: 0.9 }}
             className="absolute bottom-20 right-0 w-[400px] h-[600px] bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-[101]"
           >
              <div className="h-full flex flex-col">
                 <div className="bg-[#06B6D4] p-4 text-white flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <Bot />
                       <div>
                          <p className="font-bold text-sm">Assistant SMA / Équipe</p>
                          <p className="text-[10px] opacity-80">En ligne • Toujours prêt à aider</p>
                       </div>
                    </div>
                    <button onClick={() => setOpen(false)} className="p-1 hover:bg-white/10 rounded-lg">
                       <X size={20} />
                    </button>
                 </div>
                 <div className="flex-1 overflow-hidden relative">
                   <ChatInterface />
                 </div>
              </div>
           </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen(!open)}
        className="w-14 h-14 bg-[#06B6D4] text-white rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-200 hover:scale-110 active:scale-95 transition-all"
      >
        <MessageSquare size={24} />
      </button>
    </div>
  )
}
