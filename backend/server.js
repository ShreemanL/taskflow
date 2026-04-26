const express = require("express");
const cors = require("cors");
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory task store
let tasks = [
  { id: 1, title: "Set up Jenkins pipeline", status: "done", priority: "high", createdAt: new Date().toISOString() },
  { id: 2, title: "Write Dockerfile", status: "done", priority: "high", createdAt: new Date().toISOString() },
  { id: 3, title: "Deploy to Kubernetes", status: "in-progress", priority: "medium", createdAt: new Date().toISOString() },
  { id: 4, title: "Configure Nagios monitoring", status: "todo", priority: "low", createdAt: new Date().toISOString() },
];
let nextId = 5;

// Health check endpoint (used by Nagios)
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// Get all tasks
app.get("/api/tasks", (req, res) => {
  res.json(tasks);
});

// Get single task
app.get("/api/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json(task);
});

// Create task
app.post("/api/tasks", (req, res) => {
  const { title, priority = "medium" } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });
  const task = { id: nextId++, title, status: "todo", priority, createdAt: new Date().toISOString() };
  tasks.push(task);
  res.status(201).json(task);
});

// Update task
app.put("/api/tasks/:id", (req, res) => {
  const idx = tasks.findIndex((t) => t.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Task not found" });
  tasks[idx] = { ...tasks[idx], ...req.body };
  res.json(tasks[idx]);
});

// Delete task
app.delete("/api/tasks/:id", (req, res) => {
  const idx = tasks.findIndex((t) => t.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Task not found" });
  tasks.splice(idx, 1);
  res.json({ message: "Task deleted" });
});

// Pipeline info endpoint (for viva demo)
app.get("/api/pipeline", (req, res) => {
  res.json({
    pipeline: [
      { step: "Developer", tool: "VS Code", desc: "Code written and tested locally" },
      { step: "GitHub", tool: "Git", desc: "Code pushed to remote repository" },
      { step: "Jenkins", tool: "Jenkins CI", desc: "Auto-triggered build & test on push" },
      { step: "Docker", tool: "Docker", desc: "App containerized into Docker image" },
      { step: "Kubernetes", tool: "Minikube", desc: "Containers deployed & orchestrated" },
      { step: "Nagios", tool: "Nagios Core", desc: "App health & uptime monitored" },
    ],
  });
});

app.listen(PORT, () => {
  console.log(`TaskFlow backend running on port ${PORT}`);
});
