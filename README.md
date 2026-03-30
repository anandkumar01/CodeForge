# ✦ CodeForge — Live Compiler & Interpreter

A production-grade live code execution environment supporting Python, Java, and C++.
Built with Node.js (Express) backend and React frontend.

---

## 🗂 Project Structure

```
codeforge/
├── backend/
│   ├── server.js          ← Express code execution server
│   └── package.json
└── frontend/
    ├── src/
    │   └── App.jsx        ← React UI component
    ├── index.html
    └── package.json
```

---

## ⚡ Prerequisites

Make sure these are installed on your machine:

| Tool         | Install Command / Link                          |
|--------------|--------------------------------------------------|
| Node.js 18+  | https://nodejs.org                               |
| Python 3.x   | https://python.org (or `brew install python3`)   |
| Java JDK 17+ | https://adoptium.net (or `brew install openjdk`) |
| g++ (GCC)    | `sudo apt install g++` / `xcode-select --install`|

---

## 🚀 Backend Setup

```bash
# 1. Go to backend folder
cd backend

# 2. Install dependencies
npm install

# 3. Start the server (runs on http://localhost:4000)
npm start

# Or for development with auto-reload:
npm run dev
```

### API Endpoints

| Method | Path       | Body                          | Description              |
|--------|------------|-------------------------------|--------------------------|
| POST   | /execute   | `{ language, code }`          | Execute code and return output |
| GET    | /health    | —                             | Server health check      |

**Supported Languages:** `python`, `java`, `cpp`

**Sample Request:**
```json
POST /execute
{
  "language": "python",
  "code": "print('Hello, World!')"
}
```

**Sample Response:**
```json
{
  "stdout": "Hello, World!\n",
  "stderr": "",
  "exitCode": 0,
  "compilationError": null
}
```

---

## 🎨 Frontend Setup

### Option A: Vite + React (Recommended)

```bash
# 1. Create a new Vite React project
npm create vite@latest frontend -- --template react
cd frontend

# 2. Replace src/App.jsx with the provided App.jsx

# 3. Install and run
npm install
npm run dev
```

### Option B: Create React App

```bash
npx create-react-app frontend
cd frontend
# Replace src/App.js with App.jsx content
npm start
```

The frontend runs on `http://localhost:5173` (Vite) or `http://localhost:3000` (CRA).

---

![Uploading Screenshot 2026-03-30 at 10.45.43 AM.png…]()


## ✨ Features

### Editor
- **Auto-indentation** — pressing Enter maintains the current indent level
- **Smart indent after `:` or `{`** — adds one extra indent level for Python blocks and C++/Java braces
- **Tab key** — inserts 4 spaces (no focus trap)
- **Auto-close brackets** — `(`, `[`, `{`, `"`, `'` auto-close
- **Line numbers** — synchronized scrolling with the editor
- **Cursor position** — status bar shows line & column

### Language Support
| Language | Compiler/Interpreter | Notes                                      |
|----------|---------------------|--------------------------------------------|
| Python   | `python3`           | Direct execution, no compilation step      |
| Java     | `javac` + `java`    | Auto-detects `public class` name           |
| C++      | `g++`               | Compiles then runs binary                  |

### Output Panel
- ✅ **stdout** — normal program output (green)
- ⚠️ **stderr** — runtime errors and warnings (orange)
- ✗ **Compilation errors** — shown separately from runtime errors (red)
- **Exit code** — displayed for all executions
- **Execution time** — shown in top bar

---

## 🛡 Security Notes

> ⚠️ This server executes arbitrary code. For production use, apply these protections:

1. **Docker sandboxing** — run each execution in an isolated container
2. **Resource limits** — CPU, memory, and disk quotas per execution
3. **Network isolation** — block outbound connections from executed code
4. **User authentication** — require login before allowing execution
5. **Rate limiting** — limit executions per IP/user

**Quick Docker sandbox example:**
```bash
docker run --rm --memory=128m --cpus=0.5 --network=none \
  -v /tmp/code:/code python:3.11-slim python /code/main.py
```

---

## 🎨 Customization

### Change Server URL
In `App.jsx`, update:
```js
const SERVER_URL = "http://localhost:4000";
```

### Add More Languages
In `server.js`, add to `LANGUAGE_CONFIG`:
```js
go: {
  ext: '.go',
  compile: null,
  run: (file) => `go run "${file}"`,
  timeout: 10000,
}
```
In `App.jsx`, add to the `LANGUAGES` object with a template and color.

---

## 📦 Dependencies

**Backend:**
- `express` — HTTP server
- `cors` — Cross-origin support
- `uuid` — Unique temp directory names

**Frontend:**
- `react` — UI framework
- Google Fonts: JetBrains Mono, Syne
