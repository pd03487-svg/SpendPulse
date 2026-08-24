import React, { createContext, useContext, useState, useEffect, useRef } from 'react'

const AgentContext = createContext(null)

const API_BASE = window.location.hostname === 'localhost' && window.location.port === '3000' 
  ? 'http://localhost:8000' 
  : ''

export function AgentProvider({ children }) {
  const [tasks, setTasks] = useState([])
  const [activeTask, setActiveTask] = useState(null)
  const [templates, setTemplates] = useState([])
  const [settings, setSettings] = useState({
    openai_api_key: '',
    gemini_api_key: '',
    anthropic_api_key: '',
    default_provider: 'heuristic',
    default_model: 'auto',
    safety_level: 'balanced',
    headless_browser: true,
    max_search_results: 6,
    preferred_currency: 'INR',
    permitted_sources: ['Amazon', 'Flipkart', 'Croma', 'BestBuy']
  })
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [wsStatus, setWsStatus] = useState('disconnected')
  const [activeTab, setActiveTab] = useState('cockpit')

  const wsRef = useRef(null)

  useEffect(() => {
    fetchTemplates()
    fetchTasks()
    fetchSettings()
  }, [])

  useEffect(() => {
    if (!activeTask?.id) {
      if (wsRef.current) {
        wsRef.current.close()
        wsRef.current = null
      }
      setWsStatus('disconnected')
      return
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.hostname === 'localhost' && window.location.port === '3000' 
      ? 'localhost:8000' 
      : window.location.host
    const wsUrl = `${protocol}//${host}/api/tasks/${activeTask.id}/ws`

    setWsStatus('connecting')
    const ws = new WebSocket(wsUrl)
    wsRef.current = ws

    ws.onopen = () => {
      setWsStatus('connected')
    }

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        handleWsEvent(payload)
      } catch (err) {
        console.error('Error parsing WS message:', err)
      }
    }

    ws.onerror = (err) => {
      console.warn('WebSocket error:', err)
      setWsStatus('disconnected')
    }

    ws.onclose = () => {
      setWsStatus('disconnected')
    }

    return () => {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close()
      }
    }
  }, [activeTask?.id])

  const handleWsEvent = (msg) => {
    const { event, data } = msg

    setActiveTask((prev) => {
      if (!prev) return prev
      const updated = { ...prev }

      switch (event) {
        case 'initial_snapshot':
          return data

        case 'task_status':
          updated.status = data.status
          if (data.stats) updated.stats = { ...updated.stats, ...data.stats }
          if (data.status === 'completed') {
            fetchTasks()
          }
          break

        case 'requirement_parsed':
          updated.parsed_constraints = data
          break

        case 'plan_update':
          updated.plan = data.plan
          break

        case 'thought_log':
          if (!updated.thought_logs) updated.thought_logs = []
          if (!updated.thought_logs.find((t) => t.id === data.id)) {
            updated.thought_logs = [...updated.thought_logs, data]
          }
          break

        case 'browser_viewport':
          updated.current_url = data.url
          if (data.screenshot_b64) {
            updated.current_screenshot = data.screenshot_b64
          }
          break

        case 'sources_update':
          updated.sources = data.sources
          break

        case 'step_update':
          if (updated.plan) {
            const stepIdx = updated.plan.findIndex((s) => s.id === data.id)
            if (stepIdx >= 0) {
              const copyPlan = [...updated.plan]
              copyPlan[stepIdx] = data
              updated.plan = copyPlan
            }
          }
          break

        case 'approval_required':
          updated.pending_approval = data
          updated.status = 'awaiting_approval'
          break

        case 'final_report':
        case 'report_ready':
          updated.final_report = data
          updated.status = 'completed'
          fetchTasks()
          break

        default:
          break
      }

      return updated
    })
  }

  const fetchTemplates = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/templates`)
      if (res.ok) {
        const data = await res.json()
        setTemplates(data)
      }
    } catch (err) {
      console.warn('Failed to fetch templates:', err)
    }
  }

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks`)
      if (res.ok) {
        const data = await res.json()
        setTasks(data)
      }
    } catch (err) {
      console.warn('Failed to fetch tasks:', err)
    }
  }

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/settings`)
      if (res.ok) {
        const data = await res.json()
        setSettings(data)
      }
    } catch (err) {
      console.warn('Failed to fetch settings:', err)
    }
  }

  const updateSettings = async (newSettings) => {
    try {
      const res = await fetch(`${API_BASE}/api/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      })
      if (res.ok) {
        const data = await res.json()
        setSettings(data)
      }
    } catch (err) {
      console.error('Failed to update settings:', err)
    }
  }

  const createTask = async (payload) => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error('Failed to create task')
      const newTask = await res.json()
      setActiveTask(newTask)
      setActiveTab('cockpit')
      fetchTasks()
      return newTask
    } catch (err) {
      console.error('Create task error:', err)
      throw err
    }
  }

  const stopTask = async (taskId) => {
    try {
      await fetch(`${API_BASE}/api/tasks/${taskId}/stop`, { method: 'POST' })
      setActiveTask((prev) => (prev ? { ...prev, status: 'paused' } : null))
    } catch (err) {
      console.error('Stop task error:', err)
    }
  }

  const sendApproval = async (requestId, approved, feedback = '') => {
    if (!activeTask) return
    try {
      await fetch(`${API_BASE}/api/tasks/${activeTask.id}/approval`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request_id: requestId,
          approved,
          feedback
        })
      })
      setActiveTask((prev) =>
        prev
          ? {
              ...prev,
              pending_approval: null,
              status: approved ? 'running' : 'paused'
            }
          : null
      )
    } catch (err) {
      console.error('Approval submission error:', err)
    }
  }

  const deleteTask = async (taskId) => {
    try {
      await fetch(`${API_BASE}/api/tasks/${taskId}`, { method: 'DELETE' })
      setTasks((prev) => prev.filter((t) => t.id !== taskId))
      if (activeTask?.id === taskId) {
        setActiveTask(null)
      }
    } catch (err) {
      console.error('Delete task error:', err)
    }
  }

  return (
    <AgentContext.Provider
      value={{
        tasks,
        activeTask,
        setActiveTask,
        templates,
        settings,
        isSettingsOpen,
        setIsSettingsOpen,
        isHistoryOpen,
        setIsHistoryOpen,
        wsStatus,
        activeTab,
        setActiveTab,
        createTask,
        stopTask,
        sendApproval,
        deleteTask,
        updateSettings,
        fetchTasks
      }}
    >
      {children}
    </AgentContext.Provider>
  )
}

export function useAgent() {
  const context = useContext(AgentContext)
  if (!context) {
    throw new Error('useAgent must be used within an AgentProvider')
  }
  return context
}
