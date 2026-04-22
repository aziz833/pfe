"use client"

import React, { useEffect, useState } from "react"
import { useAuthStore } from "@/lib/store"
import ManagerDashboard from "@/components/dashboard/ManagerDashboard"
import { useRouter } from "next/navigation"

export default function ManagerDashboardPage() {
  const user = useAuthStore(state => state.user)
  const token = useAuthStore(state => state.token)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
    if (!token) router.replace("/login")
  }, [token, router])

  if (!mounted || !token || !user) return null

  const isManager = user.role === "PROJECT_MANAGER" || user.role === "PRODUCT_OWNER" || user.role === "chef_projet"
  if (!isManager) {
    if (user.role === "team_lead" || user.role === "TEAM_LEAD") router.replace("/team-lead-dashboard")
    else if (user.role === "developpeur" || user.role === "DEVELOPER") router.replace("/developer-dashboard")
    else if (user.role === "client" || user.role === "CLIENT") router.replace("/client-dashboard")
    else router.replace("/login")
    return null
  }

  return <ManagerDashboard />
}
