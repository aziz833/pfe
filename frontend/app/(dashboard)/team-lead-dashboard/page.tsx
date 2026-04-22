"use client"

import React, { useEffect, useState } from "react"
import { useAuthStore } from "@/lib/store"
import TeamLeadDashboard from "@/components/dashboard/TeamLeadDashboard"
import { useRouter } from "next/navigation"

export default function TeamLeadDashboardPage() {
  const user = useAuthStore(state => state.user)
  const token = useAuthStore(state => state.token)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
    if (!token) router.replace("/login")
  }, [token, router])

  if (!mounted || !token || !user) return null

  const isTeamLead = user.role === "TEAM_LEAD" || user.role === "team_lead"
  if (!isTeamLead) {
    if (user.role === "chef_projet" || user.role === "PROJECT_MANAGER" || user.role === "PRODUCT_OWNER") router.replace("/dashboard")
    else if (user.role === "developpeur" || user.role === "DEVELOPER") router.replace("/developer-dashboard")
    else if (user.role === "client" || user.role === "CLIENT") router.replace("/client-dashboard")
    else router.replace("/login")
    return null
  }

  return <TeamLeadDashboard />
}
