const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

const TEMP_DIR = os.tmpdir();

const LANGUAGE_CONFIG = {
  python: {
    ext: '.py',
    compile: null,
    run: (file) => `python3 "${file}"`,
    timeout: 10000,
  },
  java: {
    ext: '.java',
    compile: (file, className) => `javac "${file}"`,
    run: (file, className, dir) => `java -cp "${dir}" ${className}`,
    timeout: 15000,
    getClassName: (code) => {
      const match = code.match(/public\s+class\s+(\w+)/);
      return match ? match[1] : 'Main';
    },
  },
  cpp: {
    ext: '.cpp',
    compile: (file, outFile) => `g++ -o "${outFile}" "${file}" 2>&1`,
    run: (outFile) => `"${outFile}"`,
    timeout: 10000,
  },
};

function runCommand(cmd, options = {}) {
  return new Promise((resolve) => {
    const timeout = options.timeout || 10000;
    const proc = exec(cmd, { timeout, ...options }, (error, stdout, stderr) => {
      resolve({ error, stdout: stdout || '', stderr: stderr || '' });
    });
  });
}

app.post('/execute', async (req, res) => {
  const { language, code } = req.body;

  if (!language || !code) {
    return res.status(400).json({ error: 'Language and code are required.' });
  }

  const config = LANGUAGE_CONFIG[language];
  if (!config) {
    return res.status(400).json({ error: `Unsupported language: ${language}` });
  }

  const sessionId = uuidv4();
  const workDir = path.join(TEMP_DIR, `code_exec_${sessionId}`);
  fs.mkdirSync(workDir, { recursive: true });

  try {
    let sourceFile, outputFile, className;
    let compileResult = null;

    // ── Python ─────────────────────────────────────────────────────────────
    if (language === 'python') {
      sourceFile = path.join(workDir, `main${config.ext}`);
      fs.writeFileSync(sourceFile, code);

      const result = await runCommand(config.run(sourceFile), {
        timeout: config.timeout,
        cwd: workDir,
      });

      return res.json({
        stdout: result.stdout,
        stderr: result.stderr || (result.error && !result.stderr ? result.error.message : ''),
        exitCode: result.error ? (result.error.code || 1) : 0,
        compilationError: null,
      });
    }

    // ── Java ───────────────────────────────────────────────────────────────
    if (language === 'java') {
      className = config.getClassName(code);
      sourceFile = path.join(workDir, `${className}${config.ext}`);
      fs.writeFileSync(sourceFile, code);

      compileResult = await runCommand(config.compile(sourceFile, className), {
        timeout: config.timeout,
        cwd: workDir,
      });

      if (compileResult.error || compileResult.stderr) {
        return res.json({
          stdout: '',
          stderr: '',
          exitCode: 1,
          compilationError: compileResult.stderr || compileResult.error?.message,
        });
      }

      const runResult = await runCommand(config.run(sourceFile, className, workDir), {
        timeout: config.timeout,
        cwd: workDir,
      });

      return res.json({
        stdout: runResult.stdout,
        stderr: runResult.stderr || (runResult.error ? runResult.error.message : ''),
        exitCode: runResult.error ? (runResult.error.code || 1) : 0,
        compilationError: null,
      });
    }

    // ── C++ ────────────────────────────────────────────────────────────────
    if (language === 'cpp') {
      sourceFile = path.join(workDir, `main${config.ext}`);
      outputFile = path.join(workDir, 'main_out');
      fs.writeFileSync(sourceFile, code);

      compileResult = await runCommand(config.compile(sourceFile, outputFile), {
        timeout: config.timeout,
        cwd: workDir,
      });

      if (compileResult.error || compileResult.stdout) {
        return res.json({
          stdout: '',
          stderr: '',
          exitCode: 1,
          compilationError: compileResult.stdout || compileResult.error?.message,
        });
      }

      const runResult = await runCommand(config.run(outputFile), {
        timeout: config.timeout,
        cwd: workDir,
      });

      return res.json({
        stdout: runResult.stdout,
        stderr: runResult.stderr || (runResult.error ? runResult.error.message : ''),
        exitCode: runResult.error ? (runResult.error.code || 1) : 0,
        compilationError: null,
      });
    }

  } catch (err) {
    return res.status(500).json({ error: 'Internal server error: ' + err.message });
  } finally {
    // Cleanup temp directory
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch (_) { }
  }
});

app.get('/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Code Execution Server running on http://localhost:${PORT}`);
});
