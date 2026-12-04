import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'

const isWindows = process.platform === 'win32'
const npmCommand = isWindows ? 'npm.cmd' : 'npm'
const resetColor = '\x1b[0m'

const services = [
  { name: 'frontend', color: '\x1b[36m', args: ['run', 'dev'] },
  { name: 'backend', color: '\x1b[33m', args: ['run', 'dev:backend'] },
]

const children = new Map()
let shuttingDown = false

function logPrefixed(serviceName, color, stream, line) {
  const prefix = process.stdout.isTTY
    ? `${color}[${serviceName}]${resetColor}`
    : `[${serviceName}]`
  stream.write(`${prefix} ${line}\n`)
}

function killChildTree(child) {
  if (!child.pid || child.killed) {
    return
  }

  if (isWindows) {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
    })
    return
  }

  try {
    process.kill(-child.pid, 'SIGTERM')
  } catch {
    // El proceso ya pudo haber finalizado
  }
}

function shutdown(exitCode) {
  if (shuttingDown) {
    return
  }
  shuttingDown = true

  for (const child of children.values()) {
    killChildTree(child)
  }

  setTimeout(() => {
    for (const child of children.values()) {
      if (!isWindows && child.pid) {
        try {
          process.kill(-child.pid, 'SIGKILL')
        } catch {
          // Ignorar si ya finalizó
        }
      }
    }
    process.exit(exitCode)
  }, 500).unref()
}

process.on('SIGINT', () => {
  process.stdout.write('\n[dev:all] Deteniendo frontend y backend...\n')
  shutdown(0)
})

process.on('SIGTERM', () => {
  shutdown(0)
})

for (const service of services) {
  const child = spawn(npmCommand, service.args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: !isWindows,
    shell: isWindows,
  })

  children.set(service.name, child)

  if (child.stdout) {
    const rlOut = createInterface({ input: child.stdout })
    rlOut.on('line', (line) => {
      logPrefixed(service.name, service.color, process.stdout, line)
    })
  }

  if (child.stderr) {
    const rlErr = createInterface({ input: child.stderr })
    rlErr.on('line', (line) => {
      logPrefixed(service.name, service.color, process.stderr, line)
    })
  }

  child.on('exit', (code, signal) => {
    children.delete(service.name)

    if (!shuttingDown) {
      const reason = signal ? `señal ${signal}` : `código ${code ?? 1}`
      process.stderr.write(
        `[dev:all] El servicio ${service.name} finalizó (${reason}). Deteniendo el resto...\n`,
      )
      shutdown(code && code !== 0 ? code : 1)
    } else if (children.size === 0) {
      process.exit(0)
    }
  })
}
