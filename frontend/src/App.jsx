import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import './App.css'

const API = '/api'

const PRIORITY_CONFIG = {
  high:   { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   label: 'HIGH' },
  medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  label: 'MED' },
  low:    { color: '#10b981', bg: 'rgba(16,185,129,0.12)',  label: 'LOW' },
}

const STATUS_CONFIG = {
  todo:        { color: '#94a3b8', icon: '○', label: 'To Do' },
  'in-progress':{ color: '#3b82f6', icon: '◑', label: 'In Progress' },
  done:        { color: '#10b981', icon: '●', label: 'Done' },
}

const PIPELINE_STEPS = [
  { name: 'Developer', icon: '👨‍💻', color: '#8b5cf6', desc: 'Writes code in VS Code' },
  { name: 'GitHub',    icon: '🐙', color: '#e2e8f0', desc: 'Version control & push' },
  { name: 'Jenkins',   icon: '🔧', color: '#f59e0b', desc: 'CI/CD auto build & test' },
  { name: 'Docker',    icon: '🐳', color: '#06b6d4', desc: 'Containerize the app' },
  { name: 'Kubernetes',icon: '☸',  color: '#3b82f6', desc: 'Orchestrate containers' },
  { name: 'Nagios',    icon: '📡', color: '#10b981', desc: 'Monitor & alert' },
]

export default function App() {
  const [tasks, setTasks]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [health, setHealth]         = useState(null)
  const [activeTab, setActiveTab]   = useState('tasks')
  const [filter, setFilter]         = useState('all')
  const [showForm, setShowForm]     = useState(false)
  const [editTask, setEditTask]     = useState(null)
  const [form, setForm]             = useState({ title: '', priority: 'medium' })
  const [toast, setToast]           = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2500)
  }

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/tasks`)
      setTasks(data)
    } catch {
      showToast('Failed to fetch tasks', 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchHealth = useCallback(async () => {
    try {
      const { data } = await axios.get('/health')
      setHealth(data)
    } catch {
      setHealth({ status: 'unhealthy' })
    }
  }, [])

  useEffect(() => {
    fetchTasks()
    fetchHealth()
    const interval = setInterval(fetchHealth, 10000)
    return () => clearInterval(interval)
  }, [fetchTasks, fetchHealth])

  const handleSubmit = async () => {
    if (!form.title.trim()) return showToast('Title required', 'error')
    try {
      if (editTask) {
        await axios.put(`${API}/tasks/${editTask.id}`, form)
        showToast('Task updated!')
      } else {
        await axios.post(`${API}/tasks`, form)
        showToast('Task created!')
      }
      setForm({ title: '', priority: 'medium' })
      setShowForm(false)
      setEditTask(null)
      fetchTasks()
    } catch {
      showToast('Operation failed', 'error')
    }
  }

  const handleStatusChange = async (task, newStatus) => {
    try {
      await axios.put(`${API}/tasks/${task.id}`, { status: newStatus })
      fetchTasks()
    } catch {
      showToast('Update failed', 'error')
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/tasks/${id}`)
      showToast('Task deleted')
      fetchTasks()
    } catch {
      showToast('Delete failed', 'error')
    }
  }

  const openEdit = (task) => {
    setEditTask(task)
    setForm({ title: task.title, priority: task.priority })
    setShowForm(true)
  }

  const filtered = tasks.filter(t => filter === 'all' ? true : t.status === filter)
  const counts = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    'in-progress': tasks.filter(t => t.status === 'in-progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  }

  return (
    <div className="app">
      {/* Toast */}
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⬡</span>
            <div>
              <div className="logo-title">TaskFlow</div>
              <div className="logo-sub">DevOps Pipeline Demo</div>
            </div>
          </div>
          <div className="header-status">
            <div className={`health-dot ${health?.status === 'healthy' ? 'healthy' : 'unhealthy'}`}></div>
            <span className="health-text">
              {health?.status === 'healthy' ? `API Healthy · Uptime ${Math.floor(health.uptime)}s` : 'API Offline'}
            </span>
          </div>
          <nav className="nav">
            {['tasks', 'pipeline', 'monitoring'].map(tab => (
              <button
                key={tab}
                className={`nav-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'tasks' ? '📋 Tasks' : tab === 'pipeline' ? '🔄 Pipeline' : '📡 Monitoring'}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="main">

        {/* ─── TASKS TAB ─── */}
        {activeTab === 'tasks' && (
          <div className="section">
            {/* Stats Row */}
            <div className="stats-row">
              {[
                { label: 'Total Tasks', value: counts.total, color: '#3b82f6' },
                { label: 'To Do',       value: counts.todo,  color: '#94a3b8' },
                { label: 'In Progress', value: counts['in-progress'], color: '#3b82f6' },
                { label: 'Done',        value: counts.done,  color: '#10b981' },
              ].map(s => (
                <div className="stat-card" key={s.label}>
                  <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Toolbar */}
            <div className="toolbar">
              <div className="filter-group">
                {['all', 'todo', 'in-progress', 'done'].map(f => (
                  <button
                    key={f}
                    className={`filter-btn ${filter === f ? 'active' : ''}`}
                    onClick={() => setFilter(f)}
                  >
                    {f === 'all' ? 'All' : STATUS_CONFIG[f]?.label || f}
                  </button>
                ))}
              </div>
              <button className="btn-primary" onClick={() => { setEditTask(null); setForm({ title: '', priority: 'medium' }); setShowForm(true) }}>
                + New Task
              </button>
            </div>

            {/* Task Form */}
            {showForm && (
              <div className="form-card">
                <div className="form-title">{editTask ? 'Edit Task' : 'New Task'}</div>
                <div className="form-row">
                  <input
                    className="input"
                    placeholder="Task title..."
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                    autoFocus
                  />
                  <select
                    className="select"
                    value={form.priority}
                    onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                  >
                    <option value="high">High Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="low">Low Priority</option>
                  </select>
                  <button className="btn-primary" onClick={handleSubmit}>
                    {editTask ? 'Save' : 'Add'}
                  </button>
                  <button className="btn-ghost" onClick={() => { setShowForm(false); setEditTask(null) }}>Cancel</button>
                </div>
              </div>
            )}

            {/* Task List */}
            {loading ? (
              <div className="loading">Loading tasks…</div>
            ) : filtered.length === 0 ? (
              <div className="empty">No tasks found. Create one!</div>
            ) : (
              <div className="task-list">
                {filtered.map(task => (
                  <div key={task.id} className="task-card">
                    <div className="task-left">
                      <select
                        className="status-select"
                        value={task.status}
                        onChange={e => handleStatusChange(task, e.target.value)}
                        style={{ color: STATUS_CONFIG[task.status]?.color }}
                      >
                        <option value="todo">○ To Do</option>
                        <option value="in-progress">◑ In Progress</option>
                        <option value="done">● Done</option>
                      </select>
                      <div className="task-info">
                        <div className={`task-title ${task.status === 'done' ? 'done-text' : ''}`}>{task.title}</div>
                        <div className="task-meta">
                          <span className="task-id">#{task.id}</span>
                          <span className="task-date">{new Date(task.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="task-right">
                      <span
                        className="priority-badge"
                        style={{ color: PRIORITY_CONFIG[task.priority]?.color, background: PRIORITY_CONFIG[task.priority]?.bg }}
                      >
                        {PRIORITY_CONFIG[task.priority]?.label}
                      </span>
                      <button className="icon-btn" onClick={() => openEdit(task)} title="Edit">✏️</button>
                      <button className="icon-btn danger" onClick={() => handleDelete(task.id)} title="Delete">🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ─── PIPELINE TAB ─── */}
        {activeTab === 'pipeline' && (
          <div className="section">
            <div className="section-header">
              <h2>DevOps Pipeline Flow</h2>
              <p className="section-sub">How this application moves from developer to production</p>
            </div>
            <div className="pipeline-flow">
              {PIPELINE_STEPS.map((step, i) => (
                <div key={step.name} className="pipeline-step-wrap">
                  <div className="pipeline-step">
                    <div className="step-icon-wrap" style={{ borderColor: step.color, boxShadow: `0 0 20px ${step.color}22` }}>
                      <span className="step-icon">{step.icon}</span>
                    </div>
                    <div className="step-name" style={{ color: step.color }}>{step.name}</div>
                    <div className="step-desc">{step.desc}</div>
                  </div>
                  {i < PIPELINE_STEPS.length - 1 && <div className="pipeline-arrow">→</div>}
                </div>
              ))}
            </div>

            <div className="pipeline-detail-grid">
              <div className="detail-card">
                <div className="detail-icon">👨‍💻</div>
                <div className="detail-title">Developer</div>
                <div className="detail-body">
                  Developer writes the TaskFlow application (React frontend + Node.js backend) in VS Code.
                  Code is committed using Git and pushed to the GitHub repository.
                </div>
                <code className="code-block">git add . && git commit -m "feat: add task" && git push</code>
              </div>
              <div className="detail-card">
                <div className="detail-icon">🐙</div>
                <div className="detail-title">GitHub</div>
                <div className="detail-body">
                  GitHub stores all source code. Jenkins is configured with a webhook or polling
                  to detect new pushes and trigger a build pipeline automatically.
                </div>
                <code className="code-block">Repository: github.com/ShreemanL/taskflow</code>
              </div>
              <div className="detail-card">
                <div className="detail-icon">🔧</div>
                <div className="detail-title">Jenkins (CI/CD)</div>
                <div className="detail-body">
                  Jenkins pulls the latest code, runs tests, builds the Docker image,
                  and deploys it to Kubernetes using <span className="mono">kubectl</span>.
                </div>
                <code className="code-block">Stages: Checkout → Test → Docker Build → K8s Deploy</code>
              </div>
              <div className="detail-card">
                <div className="detail-icon">🐳</div>
                <div className="detail-title">Docker</div>
                <div className="detail-body">
                  The app is packaged into Docker containers using Dockerfiles.
                  This ensures consistent behavior across all environments.
                </div>
                <code className="code-block">docker build -t taskflow-backend:latest .</code>
              </div>
              <div className="detail-card">
                <div className="detail-icon">☸</div>
                <div className="detail-title">Kubernetes (Minikube)</div>
                <div className="detail-body">
                  Kubernetes manages container deployment, scaling, and self-healing.
                  Minikube runs a local K8s cluster on Windows using Docker Desktop.
                </div>
                <code className="code-block">kubectl apply -f k8s/deployment.yaml</code>
              </div>
              <div className="detail-card">
                <div className="detail-icon">📡</div>
                <div className="detail-title">Nagios (Monitoring)</div>
                <div className="detail-body">
                  Nagios monitors the <span className="mono">/health</span> endpoint of the backend API.
                  Alerts are sent if the service goes down or response time is slow.
                </div>
                <code className="code-block">check_http -H localhost -p 5000 -u /health</code>
              </div>
            </div>
          </div>
        )}

        {/* ─── MONITORING TAB ─── */}
        {activeTab === 'monitoring' && (
          <div className="section">
            <div className="section-header">
              <h2>System Monitoring</h2>
              <p className="section-sub">Real-time health status via the /health endpoint (Nagios monitors this)</p>
            </div>

            <div className="monitor-grid">
              <div className="monitor-card">
                <div className="monitor-header">
                  <span>API Server</span>
                  <span className={`status-pill ${health?.status === 'healthy' ? 'green' : 'red'}`}>
                    {health?.status === 'healthy' ? '● ONLINE' : '● OFFLINE'}
                  </span>
                </div>
                <div className="monitor-row"><span>Endpoint</span><code>http://localhost:5000/health</code></div>
                <div className="monitor-row"><span>Status</span><span style={{ color: health?.status === 'healthy' ? '#10b981' : '#ef4444' }}>{health?.status || 'unknown'}</span></div>
                <div className="monitor-row"><span>Uptime</span><span>{health?.uptime ? `${Math.floor(health.uptime)}s` : 'N/A'}</span></div>
                <div className="monitor-row"><span>Timestamp</span><span className="mono">{health?.timestamp ? new Date(health.timestamp).toLocaleTimeString() : 'N/A'}</span></div>
              </div>

              <div className="monitor-card">
                <div className="monitor-header"><span>Nagios Check Command</span></div>
                <code className="code-block-large">
{`# Nagios service check for TaskFlow API
define service {
  host_name           localhost
  service_description TaskFlow_API_Health
  check_command       check_http!-p 5000 -u /health
  check_interval      1
  retry_interval      1
  max_check_attempts  3
  notifications_enabled 1
}`}
                </code>
              </div>

              <div className="monitor-card">
                <div className="monitor-header"><span>Task Statistics</span></div>
                <div className="progress-section">
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
                    const count = tasks.filter(t => t.status === key).length
                    const pct = tasks.length ? Math.round((count / tasks.length) * 100) : 0
                    return (
                      <div key={key} className="progress-row">
                        <div className="progress-label">
                          <span style={{ color: cfg.color }}>{cfg.icon} {cfg.label}</span>
                          <span>{count} ({pct}%)</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${pct}%`, background: cfg.color }}></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="monitor-card">
                <div className="monitor-header"><span>Jenkins Pipeline Status</span></div>
                <div className="jenkins-stages">
                  {['Checkout', 'Run Tests', 'Docker Build', 'Push Image', 'K8s Deploy'].map((s, i) => (
                    <div key={s} className="jenkins-stage">
                      <div className="stage-num">{i + 1}</div>
                      <div className="stage-name">{s}</div>
                      <div className="stage-status success">✓ PASS</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <span>TaskFlow · DevOps Final Project · GitHub: <code>ShreemanL</code></span>
        <span>Developer → GitHub → Jenkins → Docker → Kubernetes → Nagios</span>
      </footer>
    </div>
  )
}
