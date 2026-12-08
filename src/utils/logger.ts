import { createWriteStream } from 'node:fs'

type LogFields = Record<string, unknown>

const file = createWriteStream('service.log', { flags: 'a' })
file.on('error', (err) => console.error('log file error:', err.message))

function write(level: 'info' | 'error', msg: string, fields: LogFields): void {
    file.write(JSON.stringify({ time: new Date().toISOString(), level, msg, ...fields }) + '\n')
}

export const logger = {
    info: (msg: string, fields: LogFields = {}) => write('info', msg, fields),
    error: (msg: string, fields: LogFields = {}) => write('error', msg, fields),
}
