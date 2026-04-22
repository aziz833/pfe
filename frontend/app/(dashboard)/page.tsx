"use client"

import React, { useEffect, useState } from "react"
import { useAuthStore } from "@/lib/store"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
   const user = useAuthStore(state => state.user)
   const token = useAuthStore(state => state.token)
   const [mounted, setMounted] = useState(false)
   const router = useRouter()

   useEffect(() => {
     setMounted(true)
   }, [])

   useEffect(() => {
     if (!mounted || !user || !token) return

     const role = user.role
     if (role === "chef_projet" || role === "PROJECT_MANAGER" || role === "PRODUCT_OWNER") {
       router.replace("/dashboard")
       return
     }
     if (role === "team_lead" || role === "TEAM_LEAD") {
       router.replace("/team-lead-dashboard")
       return
     }
     if (role === "developpeur" || role === "DEVELOPER") {
       router.replace("/developer-dashboard")
       return
     }
     if (role === "client" || role === "CLIENT") {
       router.replace("/client-dashboard")
       return
     }
     router.replace("/login")
   }, [mounted, user, token, router])

   return null
}
