const API = "http://127.0.0.1:8000"

export async function detect_task_risks(task: any, token: string) {
  const res = await fetch(`${API}/api/ai/analyze-risk`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ task })
  })
  return res.ok ? res.json() : null
}

export async function suggest_agile_meeting(task: any, risk: any, token: string) {
  const res = await fetch(`${API}/api/ai/suggest-meeting`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ task, risk_analysis: risk })
  })
  return res.ok ? res.json() : null
}
