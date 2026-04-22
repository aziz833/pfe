"use client"

import React, { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Bell, X, Check, AlertTriangle, Info, Clock, ExternalLink } from "lucide-react"
import axios from "axios"
import { Badge } from "@/components/ui/badge"

interface Alert {
  id: string
  title: string
  message: string
  urgency: string
  is_read: boolean
  created_at: string
}

export default function NotificationCenter({ token }: { token: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(false)

  const fetchAlerts = async () => {
    try {
      setLoading(true)
      const res = await axios.get("http://127.0.0.1:8000/api/alerts/", {
        headers: { Authorization: `Bearer ${token}` }
      })
      setAlerts(res.data)
    } catch (err) {
      console.error("Error fetching alerts", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchAlerts()
    // Poll every 30 seconds
    const interval = setInterval(() => fetchAlerts(), 30000)
    return () => clearInterval(interval)
  }, [token])

  const markAllRead = async () => {
    // Basic local state update for demo speed
    setAlerts(alerts.map(a => ({ ...a, is_read: true })))
  }

  const unreadCount = alerts.filter(a => !a.is_read).length

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all group"
      >
        <Bell className={`size-5 ${unreadCount > 0 ? "text-cyan-400" : "text-white/40"}`} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 size-2 bg-rose-500 rounded-full border border-[#0B0F1A] animate-pulse" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-4 w-96 z-50 glass-card border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <h3 className="text-sm font-orbitron font-black text-white tracking-widest uppercase">Centre d'Alertes</h3>
                <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                        <button 
                            onClick={markAllRead}
                            className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 transition-colors uppercase tracking-widest"
                        >
                            Tout lire
                        </button>
                    )}
                    <button onClick={() => setIsOpen(false)} className="text-white/20 hover:text-white transition-colors">
                        <X size={16} />
                    </button>
                </div>
              </div>

              <div className="max-h-[500px] overflow-y-auto custom-scrollbar p-2">
                {alerts.length === 0 ? (
                  <div className="py-20 flex flex-col items-center justify-center text-white/20">
                    <Bell size={40} className="mb-4 opacity-10" />
                    <p className="text-xs font-medium uppercase tracking-widest">Aucune notification</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {alerts.sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((alert) => (
                      <div 
                        key={alert.id}
                        className={`p-4 rounded-2xl transition-all border ${alert.is_read ? "bg-transparent border-transparent opacity-60" : "bg-white/[0.03] border-white/5 shadow-lg shadow-black/20"}`}
                      >
                        <div className="flex gap-4">
                          <div className={`mt-1 size-8 rounded-full flex items-center justify-center shrink-0 ${
                            alert.urgency === 'RED_CRITICAL' ? "bg-rose-500/20 text-rose-500" :
                            alert.urgency === 'ORANGE' ? "bg-orange-500/20 text-orange-500" :
                            alert.urgency === 'YELLOW' ? "bg-amber-500/20 text-amber-500" :
                            "bg-cyan-500/20 text-cyan-500"
                          }`}>
                            {alert.urgency === 'RED_CRITICAL' ? <AlertTriangle size={16} /> : <Info size={16} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                                <h4 className="text-xs font-bold text-white truncate pr-4">{alert.title}</h4>
                                <span className="text-[9px] font-medium text-white/20 whitespace-nowrap">
                                    <Clock size={10} className="inline mr-1" />
                                    {new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <p className="text-[11px] text-white/40 leading-relaxed mb-3">{alert.message}</p>
                            <div className="flex items-center gap-2">
                                <button className="text-[9px] font-bold text-white/60 hover:text-white flex items-center gap-1 transition-colors uppercase tracking-widest group">
                                    DǸtails <ExternalLink size={10} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
