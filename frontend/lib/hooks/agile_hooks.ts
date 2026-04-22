"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import axios from "axios"
import { useAuthStore } from "@/lib/store"

const API = "http://127.0.0.1:8000"

/* ────────────────────────────────── types ── */
export interface Task {
  _id: string
  title: string
  description: string
  project_id: string
  status: string
  priority: string
  deadline?: string
  progress: number
  sub_tasks: { title: string; completed: boolean }[]
  activity_count: number
  assignee_ids: string[]
  is_deliverable: boolean
  blocked_reason?: string
  sos_flag?: boolean
  days_left?: number | null
  issue_type?: "BLOCKED" | "DELAYED" | "AT_RISK" | "STAGNANT" | null
}

export interface Deliverable {
  _id: string
  task_id: string
  project_id: string
  submitter_id: string
  file_name?: string
  file_path?: string
  links: string[]
  deliverable_type: "FILE" | "LINK"
  status: "PENDING_REVIEW" | "APPROVED" | "REJECTED"
  submitted_at: string
  feedback?: string
}

export interface TLDashboard {
  tasks: Task[]
  summary: {
    total: number
    done: number
    blocked: number
    at_risk: number
    in_progress: number
  }
}

/* ────────────────────────────── useTasks ── */
export function useTasks() {
  const { token } = useAuthStore()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const headers = { Authorization: `Bearer ${token}` }

  const fetchMyTasks = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const res = await axios.get(`${API}/api/tasks/me/all`, { headers })
      setTasks(res.data)
    } catch (e: any) {
      setError("Erreur chargement tâches")
    } finally {
      setLoading(false)
    }
  }, [token])

  const updateProgress = useCallback(async (
    taskId: string,
    subTasks: { title: string; completed: boolean }[]
  ) => {
    try {
      await axios.patch(
        `${API}/api/tasks/${taskId}/progress`,
        null,
        { params: { sub_tasks: JSON.stringify(subTasks) }, headers }
      )
      setTasks(prev =>
        prev.map(t => {
          if (t._id !== taskId) return t
          const done = subTasks.filter(s => s.completed).length
          const prog = subTasks.length ? Math.round((done / subTasks.length) * 100) : 0
          return { ...t, sub_tasks: subTasks, progress: prog }
        })
      )
    } catch {
      setError("Erreur mise à jour progression")
    }
  }, [token])

  useEffect(() => { fetchMyTasks() }, [fetchMyTasks])

  return { tasks, loading, error, refetch: fetchMyTasks, updateProgress }
}

/* ────────────────────────────── useDeliverables ── */
export function useDeliverables(userId: string) {
  const { token } = useAuthStore()
  const [deliverables, setDeliverables] = useState<Deliverable[]>([])
  const [uploading, setUploading] = useState(false)

  const headers = { Authorization: `Bearer ${token}` }

  const fetchDeliverables = useCallback(async () => {
    if (!token || !userId) return
    try {
      const res = await axios.get(`${API}/api/deliverables/${userId}`, { headers })
      setDeliverables(res.data)
    } catch {}
  }, [token, userId])

  const submitFile = useCallback(async (
    taskId: string,
    projectId: string,
    file: File
  ) => {
    setUploading(true)
    const form = new FormData()
    form.append("task_id", taskId)
    form.append("project_id", projectId)
    form.append("deliverable_type", "FILE")
    form.append("file", file)
    try {
      await axios.post(`${API}/api/deliverables/`, form, {
        headers: { ...headers, "Content-Type": "multipart/form-data" }
      })
      await fetchDeliverables()
    } finally {
      setUploading(false)
    }
  }, [token, fetchDeliverables])

  const submitLink = useCallback(async (
    taskId: string,
    projectId: string,
    link: string
  ) => {
    setUploading(true)
    const form = new FormData()
    form.append("task_id", taskId)
    form.append("project_id", projectId)
    form.append("deliverable_type", "LINK")
    form.append("links", link)
    try {
      await axios.post(`${API}/api/deliverables/`, form, {
        headers: { ...headers, "Content-Type": "multipart/form-data" }
      })
      await fetchDeliverables()
    } finally {
      setUploading(false)
    }
  }, [token, fetchDeliverables])

  useEffect(() => { fetchDeliverables() }, [fetchDeliverables])

  return { deliverables, uploading, refetch: fetchDeliverables, submitFile, submitLink }
}

/* ────────────────────────────── useTeamLeaderAI ── */
export function useTeamLeaderAI() {
  const { token } = useAuthStore()
  const [dashboard, setDashboard] = useState<TLDashboard | null>(null)
  const [loading, setLoading] = useState(false)
  const [aiInsights, setAiInsights] = useState<Record<string, any>>({})

  const headers = { Authorization: `Bearer ${token}` }

  const fetchDashboard = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const res = await axios.get(`${API}/api/tasks/team-leader/dashboard`, { headers })
      setDashboard(res.data)
    } catch (err) {
      // Ignore errors (like 401) to avoid unhandled rejections
    } finally {
      setLoading(false)
    }
  }, [token])

  const analyzeTask = useCallback(async (task: Task) => {
    try {
      const { detect_task_risks, suggest_agile_meeting } = await import("@/services/aiService")
      const risk = await detect_task_risks(task, token!)
      const meeting = await suggest_agile_meeting(task, risk, token!)
      setAiInsights(prev => ({ ...prev, [task._id]: { risk, meeting } }))
      return { risk, meeting }
    } catch {
      return null
    }
  }, [token])

  // Real-time WebSocket updates
  useEffect(() => {
    if (!dashboard?.tasks?.[0]?.project_id) return
    const projectId = dashboard.tasks[0].project_id
    const ws = new WebSocket(`ws://127.0.0.1:8000/api/tasks/ws/${projectId}`)

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === "PROGRESS_UPDATE") {
          setDashboard(prev => {
            if (!prev) return prev
            return {
              ...prev,
              tasks: prev.tasks.map(t =>
                t._id === data.task_id ? { ...t, progress: data.progress } : t
              )
            }
          })
        }
      } catch {}
    }

    const ping = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) ws.send("ping")
    }, 30000)

    return () => { clearInterval(ping); ws.close() }
  }, [dashboard?.tasks?.[0]?.project_id])

  useEffect(() => { fetchDashboard() }, [fetchDashboard])

  return { dashboard, loading, aiInsights, analyzeTask, refetch: fetchDashboard }
}
