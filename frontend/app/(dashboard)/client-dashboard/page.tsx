"use client"

import React, { useEffect, useState } from "react"
import { useAuthStore } from "@/lib/store"
import { useRouter } from "next/navigation"

export default function ClientDashboardPage() {
  const user = useAuthStore(state => state.user)
  const token = useAuthStore(state => state.token)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
    if (!token) router.replace("/login")
  }, [token, router])

  if (!mounted || !token || !user) return null

  const isClient = user.role === "client" || user.role === "CLIENT"
  if (!isClient) {
    if (user.role === "chef_projet" || user.role === "PROJECT_MANAGER" || user.role === "PRODUCT_OWNER") router.replace("/dashboard")
    else if (user.role === "team_lead" || user.role === "TEAM_LEAD") router.replace("/team-lead-dashboard")
    else if (user.role === "developpeur" || user.role === "DEVELOPER") router.replace("/developer-dashboard")
    else router.replace("/login")
    return null
  }

  return (
    <div className="bg-white rounded-[3rem] border border-slate-100 p-10 shadow-sm">
      <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Espace Client</h1>
      <p className="text-slate-500 font-bold mt-3">Bienvenue {user.full_name}. Cet espace est en préparation pour la démo PFE.</p>
    </div>
  )
}
