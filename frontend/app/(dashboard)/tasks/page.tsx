"use client"

import React, { useEffect, useState } from "react"
import KanbanBoard from "@/components/kanban/KanbanBoard"
import axios from "axios"
import { useAuthStore } from "@/lib/store"
import { CheckSquare, Search, Filter, RefreshCw, LayoutGrid } from "lucide-react"
import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"

export default function GlobalTasksPage() {
  const token = useAuthStore(state => state.token)
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    try {
      // Prefer real API if available, else mock logic is handled in the components usually
      const res = await axios.get(`http://localhost:8000/api/tasks/me/all`, { 
        headers: { Authorization: `Bearer ${token}` } 
      })
      setTasks(res.data || [])
    } catch (err) {
      // Silently catch to prevent dev overlay on 401
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchData()
  }, [token])

  const handleUpdateTask = async (taskId: string, updates: any) => {
    try {
      await axios.put(`http://localhost:8000/api/tasks/${taskId}`,
        updates,
        { headers: { Authorization: `Bearer ${token}` } }
      )
    } catch (err) {
      console.error("Failed to update task", err)
    }
  }

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-6">
           <div className="size-16 rounded-[1.5rem] bg-[#0F172A] flex items-center justify-center text-white shadow-xl">
              <CheckSquare size={32} />
           </div>
           <div>
              <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Flux de Travail</h1>
              <div className="flex items-center gap-2 mt-1">
                 <Badge className="bg-[#06B6D4] text-white border-none font-bold px-3 py-0.5 uppercase tracking-widest text-[9px]">
                   KANBAN ACTIF
                 </Badge>
                 <span className="text-slate-400 text-sm font-medium">Gérez vos priorités en temps réel</span>
              </div>
           </div>
        </div>
        
        <div className="flex gap-4">
           <div className="relative group hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                className="pl-12 pr-6 py-3 bg-white border border-slate-100 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-cyan-50 focus:border-[#06B6D4] transition-all w-64 shadow-sm"
                placeholder="Rechercher une tâche..."
              />
           </div>
           <button onClick={fetchData} className="p-3.5 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-[#06B6D4] transition-all shadow-sm hover:shadow-md">
              <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
           </button>
        </div>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-40">
           <div className="relative">
              <div className="size-16 rounded-full border-4 border-slate-100 border-t-[#06B6D4] animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                 <LayoutGrid size={20} className="text-[#0F172A]" />
              </div>
           </div>
           <p className="font-black text-[10px] text-slate-300 uppercase tracking-[0.3em] mt-8">Synchronisation du Kanban SMA...</p>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-transparent"
        >
          <KanbanBoard
            initialTasks={tasks}
            onUpdate={handleUpdateTask}
          />
        </motion.div>
      )}
    </div>
  )
}
