import http from 'node:http'
import https from 'node:https'

type ApiMethod = 'GET' | 'POST' | 'DELETE' | 'PUT' | 'PATCH'

interface ApiPayload {
    url: string
    method: ApiMethod
    data?: unknown
    timeoutMs?: number
}

interface ApiResponse {
    status: number
    headers: Headers
    body: unknown
}

class GatewayApiClient {
    call(payload: ApiPayload): Promise<ApiResponse> {
        return new Promise((resolve, reject) => {
            const url = new URL(payload.url)
            const transport = url.protocol === 'https:' ? https : http
            const body = payload.data !== undefined ? JSON.stringify(payload.data) : undefined

            const controller = new AbortController()
            const timer = setTimeout(() => controller.abort(), payload.timeoutMs ?? 32000)

            const req = transport.request(
                url,
                {
                    method: payload.method,
                    signal: controller.signal,
                    headers: {
                        'Content-Type': 'application/json',
                        ...(body !== undefined ? { 'Content-Length': Buffer.byteLength(body) } : {}),
                    },
                },
                (res) => {
                    const chunks: Buffer[] = []
                    res.on('data', (chunk: Buffer) => chunks.push(chunk))
                    res.on('error', (err) => { clearTimeout(timer); reject(err) })
                    res.on('end', () => {
                        clearTimeout(timer)
                        let parsed: unknown = {}
                        try {
                            parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
                        } catch {
                            // non-JSON body: treated as empty
                        }
                        const headers = new Headers()
                        for (const [key, value] of Object.entries(res.headers)) {
                            if (typeof value === 'string') headers.set(key, value)
                        }
                        resolve({ status: res.statusCode ?? 0, headers, body: parsed })
                    })
                }
            )

            req.on('error', (err) => { clearTimeout(timer); reject(err) })
            if (body !== undefined) req.write(body)
            req.end()
        })
    }
}

export const client = new GatewayApiClient()
