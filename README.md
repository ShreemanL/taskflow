# TaskFlow — DevOps Final Project

A full-stack Task Management App demonstrating a complete DevOps pipeline:
**Developer → GitHub → Jenkins → Docker → Kubernetes → Nagios**

---

## Project Structure

```
taskflow/
├── backend/
│   ├── server.js          ← Node.js + Express REST API
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx        ← React UI (Tasks, Pipeline, Monitoring tabs)
│   │   ├── App.css
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── nginx.conf
│   └── Dockerfile
├── k8s/
│   ├── backend-deployment.yaml
│   └── frontend-deployment.yaml
├── jenkins/
│   └── Jenkinsfile
├── nagios/
│   └── taskflow.cfg
├── docker-compose.yml
└── .gitignore
```

---

## Prerequisites (install these on Windows)

1. **Node.js 18+** → https://nodejs.org
2. **Docker Desktop** → https://www.docker.com/products/docker-desktop/
   - Enable Kubernetes in Docker Desktop settings (Settings → Kubernetes → Enable Kubernetes)
3. **Git** → https://git-scm.com
4. **minikube** → https://minikube.sigs.k8s.io/docs/start/
5. **kubectl** → comes with Docker Desktop or install separately
6. **Jenkins** (Windows installer) → https://www.jenkins.io/download/

---

## STEP 1 — Run Locally (Test the App First)

Open two terminals in VS Code.

**Terminal 1 — Start Backend:**
```bash
cd backend
npm install
npm start
# Backend runs at http://localhost:5000
# Test: open http://localhost:5000/health
```

**Terminal 2 — Start Frontend:**
```bash
cd frontend
npm install
npm run dev
# Frontend runs at http://localhost:3000
```

Open http://localhost:3000 in your browser. You should see the TaskFlow UI.

---

## STEP 2 — Push to GitHub

```bash
# In the taskflow/ root folder
git init
git add .
git commit -m "feat: initial TaskFlow DevOps project"
git remote add origin https://github.com/ShreemanL/taskflow.git
git push -u origin main
```

Create the repo first at https://github.com/new (name: taskflow, public)

---

## STEP 3 — Docker (Build & Run Containers)

Make sure Docker Desktop is running.

```bash
# Build and run both containers together
docker-compose up --build

# OR build individually:
cd backend
docker build -t taskflow-backend:latest .

cd ../frontend
docker build -t taskflow-frontend:latest .

# Run backend container
docker run -d -p 5000:5000 --name taskflow-backend taskflow-backend:latest

# Test
# http://localhost:5000/health
```

---

## STEP 4 — Kubernetes with Minikube

```bash
# Start minikube (uses Docker driver on Windows)
minikube start --driver=docker

# Load local Docker images into minikube
minikube image load taskflow-backend:latest
minikube image load taskflow-frontend:latest

# Deploy
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/frontend-deployment.yaml

# Check status
kubectl get pods
kubectl get services

# Get minikube IP
minikube ip
# Example output: 192.168.49.2
# Backend  → http://192.168.49.2:30500/health
# Frontend → http://192.168.49.2:30300
```

---

## STEP 5 — Jenkins Setup

1. **Install Jenkins** on Windows (download .msi installer)
2. Start Jenkins at http://localhost:8080
3. Install plugins: **Git**, **Pipeline**, **Docker Pipeline**
4. Create New Job → Pipeline
5. Under Pipeline Definition: choose **Pipeline script from SCM**
6. SCM: Git, URL: https://github.com/ShreemanL/taskflow.git
7. Script Path: `jenkins/Jenkinsfile`
8. Save → Build Now

Jenkins will automatically:
- Pull code from GitHub
- Run tests
- Build Docker images
- Deploy to Kubernetes

---

## STEP 6 — Nagios Monitoring

**Option A: Install Nagios on Windows via WSL (Ubuntu)**
```bash
# In WSL Ubuntu terminal
sudo apt update
sudo apt install nagios4 nagios-plugins -y
sudo systemctl start nagios4

# Copy config
sudo cp nagios/taskflow.cfg /etc/nagios4/conf.d/
sudo systemctl restart nagios4

# Open Nagios dashboard: http://localhost/nagios4
# Default login: nagiosadmin / nagios
```

**Option B: Use Docker for Nagios (easier)**
```bash
docker run -d \
  --name nagios \
  -p 8081:80 \
  -v $(pwd)/nagios/taskflow.cfg:/opt/nagios/etc/objects/taskflow.cfg \
  jasonrivers/nagios:latest

# Open: http://localhost:8081/nagios
# Login: nagiosadmin / nagios
```

---

## API Endpoints (for viva explanation)

| Method | Endpoint         | Description          |
|--------|-----------------|----------------------|
| GET    | /health          | Health check (Nagios)|
| GET    | /api/tasks       | List all tasks       |
| POST   | /api/tasks       | Create new task      |
| PUT    | /api/tasks/:id   | Update a task        |
| DELETE | /api/tasks/:id   | Delete a task        |
| GET    | /api/pipeline    | Pipeline info        |

---

## Pipeline Explanation (for Viva)

| Stage       | Tool        | What it Does                                      |
|-------------|-------------|---------------------------------------------------|
| Developer   | VS Code     | Write React + Node.js app, commit with Git        |
| GitHub      | Git         | Version control, stores code, triggers Jenkins    |
| Jenkins     | Jenkins CI  | Auto-pulls code, runs tests, builds Docker image  |
| Docker      | Docker      | Packages app into portable containers             |
| Kubernetes  | Minikube    | Deploys containers, manages scaling & health      |
| Nagios      | Nagios Core | Monitors /health endpoint, sends alerts if down   |
