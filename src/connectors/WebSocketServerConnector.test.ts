import { readFileSync } from 'fs'
import fs from 'fs/promises'
import { join } from 'path'
import { WebSocket } from 'ws'
import { readRecentLogs } from '../logging/logReader'
import WebSocketServerConnector from './WebSocketServerConnector'

jest.mock('../logging/logReader', () => ({
  readRecentLogs: jest.fn(),
}))

const mockedReadRecentLogs = readRecentLogs as jest.MockedFunction<
  typeof readRecentLogs
>

type TestableConnector = {
  getBackendChangelog: (
    ws: WebSocket,
    message: { requestId?: string },
  ) => Promise<void>
  getBackendLogs: (
    ws: WebSocket,
    message: { requestId?: string },
  ) => Promise<void>
}

describe('WebSocketServerConnector', () => {
  const getConnector = () =>
    Object.create(WebSocketServerConnector.prototype) as TestableConnector

  const getSocket = () =>
    ({
      readyState: WebSocket.OPEN,
      send: jest.fn(),
    } as unknown as WebSocket)

  beforeEach(() => {
    jest.clearAllMocks()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('returns the packaged backend changelog for the requesting client', async () => {
    const socket = getSocket()
    await getConnector().getBackendChangelog(socket, { requestId: '23' })
    const data = readFileSync(join(__dirname, '../../CHANGELOG.md'), 'utf8')
    expect(data).toMatch(/^# Backend changelog/)
    expect(socket.send).toHaveBeenCalledWith(
      JSON.stringify({ type: 'backendChangelogResult', requestId: '23', data }),
    )
  })

  it('rejects a changelog request without an id before reading the file', async () => {
    const read = jest.spyOn(fs, 'readFile')
    const socket = getSocket()
    await getConnector().getBackendChangelog(socket, {})
    expect(read).not.toHaveBeenCalled()
    expect(socket.send).toHaveBeenCalledWith(
      JSON.stringify({
        type: 'commandResult',
        success: false,
        error: 'Invalid changelog request',
      }),
    )
  })

  it('reports an unavailable changelog without exposing filesystem details', async () => {
    jest.spyOn(fs, 'readFile').mockRejectedValueOnce(new Error('private path'))
    const socket = getSocket()
    await getConnector().getBackendChangelog(socket, { requestId: '9' })
    expect(socket.send).toHaveBeenCalledWith(
      JSON.stringify({
        type: 'commandResult',
        requestId: '9',
        success: false,
        error: 'Backend changelog unavailable',
      }),
    )
  })

  it('returns the recent logs for a valid request', async () => {
    const entries = [
      {
        time: '2026-09-07T10:00:00.000Z',
        level: 'info' as const,
        scope: 'Application',
        message: 'Backend starting',
      },
    ]
    mockedReadRecentLogs.mockResolvedValue(entries)
    const socket = getSocket()

    await getConnector().getBackendLogs(socket, { requestId: '42' })

    expect(socket.send).toHaveBeenCalledWith(
      JSON.stringify({
        type: 'backendLogsResult',
        requestId: '42',
        data: entries,
      }),
    )
  })

  it('rejects a request without an id', async () => {
    const socket = getSocket()

    await getConnector().getBackendLogs(socket, {})

    expect(mockedReadRecentLogs).not.toHaveBeenCalled()
    expect(socket.send).toHaveBeenCalledWith(
      JSON.stringify({
        type: 'commandResult',
        success: false,
        error: 'Invalid backend logs request',
      }),
    )
  })
})
