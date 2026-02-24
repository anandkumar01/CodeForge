import { useState, useRef, useEffect, useCallback } from "react";

const LANGUAGES = {
  python: {
    label: "Python",
    icon: "🐍",
    version: "3.x",
    color: "#3b82f6",
    template: `# Python — Hello World
def greet(name):
    return f"Hello, {name}!"

print(greet("World"))
print("Sum:", sum(range(1, 11)))
`,
    indentChar: "    ",
  },
  java: {
    label: "Java",
    icon: "☕",
    version: "JDK 17",
    color: "#f97316",
    template: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        for (int i = 1; i <= 5; i++) {
            System.out.println("Count: " + i);
        }
    }
}`,
    indentChar: "    ",
  },
  cpp: {
    label: "C++",
    icon: "⚙️",
    version: "g++ 17",
    color: "#a855f7",
    template: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    vector<int> nums = {1, 2, 3, 4, 5};
    int sum = 0;
    for (int n : nums) sum += n;
    cout << "Sum: " << sum << endl;
    return 0;
}`,
    indentChar: "    ",
  },
};

const SERVER_URL = "http://localhost:4000";

function LineNumbers({ code, scrollTop }) {
  const lines = code.split("\n").length;
  const ref = useRef();

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = scrollTop;
  }, [scrollTop]);

  return (
    <div
      ref={ref}
      style={{
        width: "48px",
        minWidth: "48px",
        background: "transparent",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        overflowY: "hidden",
        padding: "16px 0",
        userSelect: "none",
        flexShrink: 0,
      }}
    >
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          style={{
            height: "22px",
            lineHeight: "22px",
            textAlign: "right",
            paddingRight: "12px",
            color: "rgba(255,255,255,0.2)",
            fontSize: "13px",
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          }}
        >
          {i + 1}
        </div>
      ))}
    </div>
  );
}

function StatusBar({ language, lines, chars, cursorLine, cursorCol }) {
  const lang = LANGUAGES[language];
  return (
    <div
      style={{
        height: "28px",
        background: lang.color + "22",
        borderTop: `1px solid ${lang.color}44`,
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: "20px",
        fontSize: "11.5px",
        fontFamily: "'JetBrains Mono', monospace",
        color: "rgba(255,255,255,0.4)",
        flexShrink: 0,
      }}
    >
      <span style={{ color: lang.color, fontWeight: 600 }}>
        {lang.icon} {lang.label} {lang.version}
      </span>
      <span>Ln {cursorLine}, Col {cursorCol}</span>
      <span>{lines} lines</span>
      <span>{chars} chars</span>
      <span style={{ marginLeft: "auto" }}>UTF-8 · LF</span>
    </div>
  );
}

function OutputPanel({ result, running }) {
  const hasError = result && (result.compilationError || result.stderr || result.exitCode !== 0);
  const isEmpty = !result && !running;

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        background: "#0a0a0f",
        position: "relative",
      }}
    >
      {/* Output header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "10px 16px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          gap: "10px",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            background: running
              ? "#f59e0b"
              : result
              ? hasError
                ? "#ef4444"
                : "#22c55e"
              : "rgba(255,255,255,0.15)",
            boxShadow: running
              ? "0 0 8px #f59e0b"
              : result
              ? hasError
                ? "0 0 8px #ef4444"
                : "0 0 8px #22c55e"
              : "none",
            animation: running ? "pulse 1s infinite" : "none",
          }}
        />
        <span
          style={{
            fontSize: "12px",
            fontFamily: "'JetBrains Mono', monospace",
            color: "rgba(255,255,255,0.5)",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {running ? "Executing..." : result ? (hasError ? "Error" : "Output") : "Terminal"}
        </span>
        {result && !running && (
          <span
            style={{
              marginLeft: "auto",
              fontSize: "11px",
              color: hasError ? "#ef444488" : "#22c55e88",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            exit code: {result.exitCode ?? 0}
          </span>
        )}
      </div>

      {/* Output content */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "16px",
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          fontSize: "13px",
          lineHeight: "1.7",
        }}
      >
        {isEmpty && (
          <div
            style={{
              color: "rgba(255,255,255,0.12)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              gap: "12px",
            }}
          >
            <span style={{ fontSize: "32px", opacity: 0.4 }}>▶</span>
            <span style={{ fontSize: "13px", letterSpacing: "0.05em" }}>
              Run your code to see output
            </span>
          </div>
        )}

        {running && (
          <div style={{ color: "#f59e0b", display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>◌</span>
            <span>Running...</span>
          </div>
        )}

        {result && !running && (
          <>
            {result.compilationError && (
              <div>
                <div style={{ color: "#ef4444", marginBottom: "8px", fontWeight: 600, fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  ✗ Compilation Error
                </div>
                <pre
                  style={{
                    color: "#fca5a5",
                    margin: 0,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    background: "rgba(239,68,68,0.06)",
                    padding: "12px",
                    borderRadius: "6px",
                    borderLeft: "3px solid #ef4444",
                  }}
                >
                  {result.compilationError}
                </pre>
              </div>
            )}

            {result.stdout && (
              <div style={{ marginBottom: result.stderr ? "16px" : 0 }}>
                {!result.compilationError && (
                  <div style={{ color: "#22c55e", marginBottom: "8px", fontWeight: 600, fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                    ✓ Output
                  </div>
                )}
                <pre
                  style={{
                    color: "#d4d4d8",
                    margin: 0,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {result.stdout}
                </pre>
              </div>
            )}

            {result.stderr && (
              <div>
                <div style={{ color: "#f97316", marginBottom: "8px", fontWeight: 600, fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  ⚠ Runtime Error / stderr
                </div>
                <pre
                  style={{
                    color: "#fdba74",
                    margin: 0,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    background: "rgba(249,115,22,0.06)",
                    padding: "12px",
                    borderRadius: "6px",
                    borderLeft: "3px solid #f97316",
                  }}
                >
                  {result.stderr}
                </pre>
              </div>
            )}

            {!result.stdout && !result.stderr && !result.compilationError && (
              <span style={{ color: "rgba(255,255,255,0.25)" }}>(no output)</span>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function LiveCompiler() {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(LANGUAGES.python.template);
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [serverStatus, setServerStatus] = useState("checking");
  const [executionTime, setExecutionTime] = useState(null);
  const textareaRef = useRef();

  // Check server health
  useEffect(() => {
    fetch(`${SERVER_URL}/health`)
      .then((r) => r.json())
      .then(() => setServerStatus("online"))
      .catch(() => setServerStatus("offline"));
  }, []);

  const handleLangChange = (lang) => {
    setLanguage(lang);
    setCode(LANGUAGES[lang].template);
    setResult(null);
    setExecutionTime(null);
  };

  const handleKeyDown = useCallback(
    (e) => {
      const ta = textareaRef.current;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const val = ta.value;
      const lang = LANGUAGES[language];

      // Tab → insert indent
      if (e.key === "Tab") {
        e.preventDefault();
        const indent = lang.indentChar;
        const newVal = val.slice(0, start) + indent + val.slice(end);
        setCode(newVal);
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = start + indent.length;
        });
        return;
      }

      // Enter → auto-indent
      if (e.key === "Enter") {
        e.preventDefault();

        const lineStart = val.lastIndexOf("\n", start - 1) + 1;
        const currentLine = val.slice(lineStart, start);

        const indentMatch = currentLine.match(/^(\s*)/);
        const currentIndent = indentMatch ? indentMatch[1] : "";

        const trimmed = currentLine.trimEnd();

        const isPython = language === "python";
        const isBraceLanguage = !isPython;

        let insert = "";

        // =========================
        // 🐍 PYTHON LOGIC
        // =========================
        if (isPython) {
          const shouldIndent = trimmed.endsWith(":");
          insert = "\n" + currentIndent + (shouldIndent ? lang.indentChar : "");
          const newVal = val.slice(0, start) + insert + val.slice(end);
          setCode(newVal);

          requestAnimationFrame(() => {
            ta.selectionStart = ta.selectionEnd = start + insert.length;
          });
          return;
        }

        // =========================
        // ☕ BRACE LANGUAGES LOGIC
        // =========================
        if (isBraceLanguage && trimmed.endsWith("{")) {
          insert = "\n" + currentIndent + lang.indentChar + "\n" + currentIndent;
          const newVal = val.slice(0, start) + insert + val.slice(end);
          setCode(newVal);

          requestAnimationFrame(() => {
            const cursorPos = start + 1 + currentIndent.length + lang.indentChar.length;
            ta.selectionStart = ta.selectionEnd = cursorPos;
          });

          return;
        }

        // =========================
        // DEFAULT ENTER
        // =========================
        insert = "\n" + currentIndent;
        const newVal = val.slice(0, start) + insert + val.slice(end);
        setCode(newVal);

        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = start + insert.length;
        });
        return;
      }

      // Auto-close brackets
      const pairs = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'" };
      if (pairs[e.key] && start === end) {
        e.preventDefault();
        const close = pairs[e.key];
        const newVal = val.slice(0, start) + e.key + close + val.slice(end);
        setCode(newVal);
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = start + 1;
        });
        return;
      }
    },
    [language]
  );

  const updateCursor = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    const pos = ta.selectionStart;
    const before = ta.value.slice(0, pos);
    const lines = before.split("\n");
    setCursor({ line: lines.length, col: lines[lines.length - 1].length + 1 });
  }, []);

  const handleScroll = (e) => setScrollTop(e.target.scrollTop);

  const runCode = async () => {
    if (running || serverStatus === "offline") return;
    setRunning(true);
    setResult(null);
    setExecutionTime(null);
    const t0 = Date.now();
    try {
      const resp = await fetch(`${SERVER_URL}/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code }),
      });
      const data = await resp.json();
      setResult(data);
      setExecutionTime(Date.now() - t0);
    } catch (err) {
      setResult({
        compilationError: null,
        stdout: "",
        stderr: "Could not connect to execution server.\nMake sure the backend is running at " + SERVER_URL,
        exitCode: 1,
      });
    } finally {
      setRunning(false);
    }
  };

  const lines = code.split("\n").length;
  const lang = LANGUAGES[language];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Syne:wght@500;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #06060d; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes slideIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glow { 0%,100%{box-shadow:0 0 20px rgba(99,102,241,.3)} 50%{box-shadow:0 0 40px rgba(99,102,241,.6)} }
        textarea { caret-color: #a78bfa !important; }
      `}</style>

      <div
        style={{
          width: "100vw",
          height: "100vh",
          background: "#06060d",
          display: "flex",
          flexDirection: "column",
          fontFamily: "'Syne', sans-serif",
          overflow: "hidden",
        }}
      >
        {/* ── TOP BAR ─────────────────────────────────────────────────────── */}
        <div
          style={{
            height: "60px",
            background: "rgba(255,255,255,0.02)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            padding: "0 24px",
            gap: "20px",
            flexShrink: 0,
          }}
        >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginRight: "12px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: "linear-gradient(135deg, #6366f1, #a855f7)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "16px",
                flexShrink: 0,
              }}
            >
              ✦
            </div>
            <span
              style={{
                fontSize: "18px",
                fontWeight: 800,
                color: "#fff",
                letterSpacing: "-0.02em",
              }}
            >
              CodeForge
            </span>
          </div>

          {/* Language selector */}
          <div style={{ display: "flex", gap: "6px" }}>
            {Object.entries(LANGUAGES).map(([key, val]) => (
              <button
                key={key}
                onClick={() => handleLangChange(key)}
                style={{
                  padding: "6px 14px",
                  borderRadius: "8px",
                  border: language === key ? `1px solid ${val.color}66` : "1px solid rgba(255,255,255,0.08)",
                  background: language === key ? val.color + "22" : "transparent",
                  color: language === key ? val.color : "rgba(255,255,255,0.4)",
                  fontSize: "13px",
                  fontFamily: "'Syne', sans-serif",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  transition: "all 0.2s",
                  letterSpacing: "0.01em",
                }}
              >
                <span>{val.icon}</span>
                {val.label}
              </button>
            ))}
          </div>

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Server status */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: serverStatus === "online" ? "#22c55e" : serverStatus === "offline" ? "#ef4444" : "#f59e0b",
                boxShadow: serverStatus === "online" ? "0 0 6px #22c55e" : "none",
              }}
            />
            <span
              style={{
                fontSize: "11.5px",
                fontFamily: "'JetBrains Mono', monospace",
                color: "rgba(255,255,255,0.3)",
              }}
            >
              {serverStatus === "online" ? "Server Online" : serverStatus === "offline" ? "Server Offline" : "Connecting..."}
            </span>
          </div>

          {executionTime && (
            <span
              style={{
                fontSize: "11.5px",
                fontFamily: "'JetBrains Mono', monospace",
                color: "rgba(255,255,255,0.2)",
              }}
            >
              ⏱ {executionTime}ms
            </span>
          )}

          {/* Run button */}
          <button
            onClick={runCode}
            disabled={running || serverStatus === "offline"}
            style={{
              padding: "8px 22px",
              borderRadius: "10px",
              border: "none",
              background: running
                ? "rgba(255,255,255,0.06)"
                : "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: running ? "rgba(255,255,255,0.3)" : "#fff",
              fontSize: "14px",
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700,
              cursor: running || serverStatus === "offline" ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              transition: "all 0.2s",
              boxShadow: running ? "none" : "0 0 20px rgba(99,102,241,0.3)",
              letterSpacing: "0.02em",
            }}
          >
            {running ? (
              <>
                <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>◌</span>
                Running
              </>
            ) : (
              <>▶ Run</>
            )}
          </button>
        </div>

        {/* ── MAIN AREA ────────────────────────────────────────────────────── */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

          {/* ── EDITOR PANEL ─────────────────────────────────────────────── */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              borderRight: "1px solid rgba(255,255,255,0.06)",
              minWidth: 0,
              animation: "slideIn 0.3s ease",
            }}
          >
            {/* Editor header */}
            <div
              style={{
                height: "38px",
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
                borderBottom: "1px solid rgba(255,255,255,0.05)",
                gap: "8px",
                flexShrink: 0,
                background: "rgba(255,255,255,0.01)",
              }}
            >
              <span style={{ fontSize: "11px", fontFamily: "'JetBrains Mono', monospace", color: lang.color, opacity: 0.8 }}>
                {lang.icon}
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontFamily: "'JetBrains Mono', monospace",
                  color: "rgba(255,255,255,0.4)",
                }}
              >
                main{language === "python" ? ".py" : language === "java" ? ".java" : ".cpp"}
              </span>
              <div
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: lang.color,
                  marginLeft: "2px",
                  opacity: 0.7,
                }}
              />
            </div>

            {/* Editor body */}
            <div style={{ flex: 1, display: "flex", overflow: "hidden", position: "relative" }}>
              <LineNumbers code={code} scrollTop={scrollTop} />
              <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
                <textarea
                  ref={textareaRef}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onScroll={handleScroll}
                  onClick={updateCursor}
                  onKeyUp={updateCursor}
                  spellCheck={false}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    resize: "none",
                    color: "#e4e4e7",
                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    fontSize: "13.5px",
                    lineHeight: "22px",
                    padding: "16px 20px",
                    tabSize: 4,
                    overflowY: "auto",
                    overflowX: "auto",
                    whiteSpace: "pre",
                  }}
                />
              </div>
            </div>

            <StatusBar
              language={language}
              lines={lines}
              chars={code.length}
              cursorLine={cursor.line}
              cursorCol={cursor.col}
            />
          </div>

          {/* ── OUTPUT PANEL ─────────────────────────────────────────────── */}
          <div
            style={{
              width: "42%",
              display: "flex",
              flexDirection: "column",
              background: "#0a0a0f",
            }}
          >
            {/* Output header */}
            <div
              style={{
                height: "38px",
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
                borderBottom: "1px solid rgba(255,255,255,0.05)",
                flexShrink: 0,
                background: "rgba(255,255,255,0.01)",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontFamily: "'JetBrains Mono', monospace",
                  color: "rgba(255,255,255,0.35)",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Console Output
              </span>
            </div>

            <OutputPanel result={result} running={running} />
          </div>
        </div>

        {/* ── KEYBOARD SHORTCUTS BAR ──────────────────────────────────────── */}
        <div
          style={{
            height: "26px",
            background: "rgba(99,102,241,0.08)",
            borderTop: "1px solid rgba(99,102,241,0.15)",
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            gap: "20px",
            flexShrink: 0,
          }}
        >
          {[
            ["Tab", "Indent"],
            ["Enter", "Auto-indent"],
            ["( [ { ' \"", "Auto-close"],
          ].map(([key, desc]) => (
            <div
              key={key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "10.5px",
                color: "rgba(255,255,255,0.25)",
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              <span
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "3px",
                  padding: "0 5px",
                  fontSize: "10px",
                  color: "rgba(255,255,255,0.4)",
                }}
              >
                {key}
              </span>
              <span>{desc}</span>
            </div>
          ))}
          <div style={{ marginLeft: "auto", fontSize: "10.5px", color: "rgba(255,255,255,0.15)", fontFamily: "'JetBrains Mono', monospace" }}>
            CodeForge Live Compiler · Python · Java · C++
          </div>
        </div>
      </div>
    </>
  );
}
