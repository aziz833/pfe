"use client"

import React, { useEffect, useState } from "react"
import axios from "axios"
import { useAuthStore } from "@/lib/store"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, ListTodo, MoreHorizontal, LayoutGrid, Clock } from "lucide-react"
import { format, startOfWeek, endOfWeek, addDays, startOfMonth, endOfMonth, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns"
import { fr } from "date-fns/locale"
import TaskDetailModal from "@/components/kanban/TaskDetailModal"
import { Task } from "@/components/kanban/KanbanBoard"
import { Badge } from "@/components/ui/badge"
import { motion, AnimatePresence } from "framer-motion"

export default function CalendarPage() {
  const token = useAuthStore(state => state.token)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchData = async () => {
    try {
      const [tasksRes, usersRes] = await Promise.all([
        axios.get(`http://localhost:8000/api/tasks/me/all`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`http://localhost:8000/api/members/`, { headers: { Authorization: `Bearer ${token}` } })
      ])
      setTasks(tasksRes.data || [])
      setTeamMembers(usersRes.data || [])
    } catch (err) {
      console.error("Error fetching tasks:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchData()
  }, [token])

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const res = await axios.put(`http://localhost:8000/api/tasks/${taskId}`, 
        updates,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setTasks(tasks.map((t: any) => t._id === taskId ? res.data : t))
    } catch (err) {
      alert("Erreur lors de la mise à jour")
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm("Supprimer cette tâche ?")) return
    try {
      await axios.delete(`http://localhost:8000/api/tasks/${taskId}`, 
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setTasks(tasks.filter((t: any) => t._id !== taskId))
      setIsModalOpen(false)
    } catch (err) {
      alert("Erreur lors de la suppression")
    }
  }

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-2xl font-black tracking-tight text-[#0F172A] flex items-center gap-4 uppercase">
          {format(currentMonth, "MMMM yyyy", { locale: fr })}
        </h3>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-3 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-all bg-white shadow-sm">
            <ChevronLeft size={20} className="text-slate-600" />
          </button>
          <button onClick={nextMonth} className="p-3 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-all bg-white shadow-sm">
            <ChevronRight size={20} className="text-slate-600" />
          </button>
        </div>
      </div>
    )
  }

  const renderDays = () => {
    const dateFormat = "EEEE"
    const days = []
    let startDate = startOfWeek(currentMonth, { locale: fr })

    for (let i = 0; i < 7; i++) {
      days.push(
        <div className="flex-1 text-center font-black text-[10px] uppercase tracking-[0.2em] text-slate-300 py-5" key={i}>
          {format(addDays(startDate, i), dateFormat, { locale: fr })}
        </div>
      )
    }
    return <div className="flex border-b border-slate-100">{days}</div>
  }

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart, { locale: fr })
    const endDate = endOfWeek(monthEnd, { locale: fr })

    const dateFormat = "d"
    const rows = []
    let days = []
    let day = startDate
    let formattedDate = ""

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, dateFormat)
        const cloneDay = day

        const dayTasks = tasks.filter(t => t.deadline && isSameDay(new Date(t.deadline), cloneDay))

        days.push(
          <div
            className={`flex-1 min-h-[160px] p-4 border-r border-b border-slate-50 bg-white transition-all relative group
              ${!isSameMonth(day, monthStart) ? "bg-slate-50/30 opacity-30" : "hover:bg-slate-50/50"}
            `}
            key={day.toString()}
          >
            <div className="flex justify-between items-start">
              <span className={`text-sm font-black inline-flex items-center justify-center size-8 rounded-xl ${isSameDay(day, new Date()) ? 'bg-[#06B6D4] text-white shadow-lg shadow-cyan-100' : 'text-slate-400 group-hover:text-[#0F172A]'}`}>
                {formattedDate}
              </span>
            </div>
            <div className="mt-4 space-y-2 max-h-[100px] overflow-y-auto no-scrollbar">
              {dayTasks.map(task => {
                const isDone = task.status === "DONE"
                return (
                  <motion.div 
                    key={task._id} 
                    layoutId={task._id}
                    onClick={() => { setSelectedTask(task); setIsModalOpen(true); }}
                    className={`text-[10px] p-2.5 rounded-xl cursor-pointer font-black uppercase tracking-tight border shadow-sm transition-all hover:-translate-y-1
                      ${isDone 
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                        : "bg-cyan-50 text-[#06B6D4] border-cyan-100"}`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div className={`size-1.5 rounded-full ${isDone ? 'bg-emerald-500' : 'bg-[#06B6D4]'}`} />
                      <span className="truncate">{task.title}</span>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        )
        day = addDays(day, 1)
      }
      rows.push(
        <div className="flex w-full" key={day.toString()}>
          {days}
        </div>
      )
      days = []
    }
    return <div className="border-l border-t border-slate-50 rounded-[2rem] overflow-hidden shadow-2xl shadow-slate-200/40">{rows}</div>
  }

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-6">
           <div className="size-16 rounded-[1.5rem] bg-[#0F172A] flex items-center justify-center text-white shadow-xl">
              <CalendarIcon size={32} />
           </div>
           <div>
              <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Agenda des Missions</h1>
              <div className="flex items-center gap-2 mt-1">
                 <Badge className="bg-[#6366F1] text-white border-none font-bold px-3 py-0.5 uppercase tracking-widest text-[9px]">
                   VUE TEMPORELLE
                 </Badge>
                 <span className="text-slate-400 text-sm font-medium">Suivez l'échéance des jalons critiques</span>
              </div>
           </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="bg-white p-2 rounded-2xl border border-slate-100 flex items-center gap-4 shadow-sm">
              <div className="size-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                 <Clock size={20} />
              </div>
              <div className="pr-4">
                 <p className="text-[9px] font-black text-slate-300 uppercase">Synchronisation</p>
                 <p className="text-xs font-black text-[#0F172A]">TEMPS RÉEL</p>
              </div>
           </div>
        </div>
      </header>

      {loading ? (
        <div className="py-40 flex flex-col items-center justify-center">
           <div className="size-16 rounded-full border-4 border-slate-100 border-t-[#06B6D4] animate-spin" />
           <p className="font-black text-[10px] text-slate-300 uppercase tracking-[0.3em] mt-8">Génération de la vue temporelle...</p>
        </div>
      ) : (
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl p-10 max-w-7xl mx-auto">
          {renderHeader()}
          {renderDays()}
          {renderCells()}
        </div>
      )}

      {selectedTask && (
        <TaskDetailModal
          isOpen={isModalOpen}
          task={selectedTask}
          teamMembers={teamMembers}
          onClose={() => setIsModalOpen(false)}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  )
}
