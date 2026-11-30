import DanielRoomController from './DanielRoomController'
import LightPreset from '../../helpers/LightPreset'
import Entities from '../../configs/entities.config'
import { serviceCall, webSocketMessage } from '../../events/events'
import WS_CMD from '../../connectors/wsCommands'
import { emitStateUpdate, mockEntity } from '../../utils/testUtils'

describe('DanielRoomController remote integration', () => {
  beforeEach(() => {
    mockEntity(Entities.sensor.remote.danielBed, 'None')
    mockEntity(Entities.light.danielRoom.bedLamp, 'off')
    mockEntity(Entities.light.danielRoom.shelves, 'off')
  })

  afterEach(() => {
    serviceCall.resetListeners()
    jest.restoreAllMocks()
  })

  it('applies local levels without toggling and forwards the existing external on actions', () => {
    const applyLevel = jest
      .spyOn(LightPreset.prototype, 'applyLevel')
      .mockImplementation(() => undefined)
    const toggleLevel = jest
      .spyOn(LightPreset.prototype, 'toggleLevel')
      .mockImplementation(() => undefined)
    const remoteCommand = jest.fn()
    webSocketMessage(WS_CMD.incoming.REMOTE_CONTROL).on(remoteCommand)
    new DanielRoomController()

    emitStateUpdate(Entities.sensor.remote.danielBed, '3_double')

    expect(applyLevel).toHaveBeenCalledTimes(1)
    expect(applyLevel).toHaveBeenNthCalledWith(1, 1)
    expect(toggleLevel).not.toHaveBeenCalled()
    expect(
      remoteCommand.mock.calls.map(([payload]) => payload.message),
    ).toEqual([
      { id: Entities.sensor.remote.kitchen, value: '2_single' },
      { id: Entities.sensor.remote.livingRoom, value: '2_double' },
    ])
  })

  it('forwards all off actions and executes the local off action', () => {
    const remoteCommand = jest.fn()
    const lightCommand = jest.fn()
    webSocketMessage(WS_CMD.incoming.REMOTE_CONTROL).on(remoteCommand)
    serviceCall.on(lightCommand)
    new DanielRoomController()

    emitStateUpdate(Entities.sensor.remote.danielBed, '3_hold')

    expect(
      remoteCommand.mock.calls.map(([payload]) => payload.message),
    ).toEqual([
      { id: Entities.sensor.remote.danielBed, value: '3_single' },
      { id: Entities.sensor.remote.kitchen, value: '3_single' },
      { id: Entities.sensor.remote.livingRoom, value: '6_single' },
    ])
    expect(lightCommand.mock.calls.map(([payload]) => payload)).toEqual([
      {
        entityId: Entities.light.danielRoom.bedLamp,
        domain: 'light',
        service: 'turn_off',
      },
      {
        entityId: Entities.light.danielRoom.shelves,
        domain: 'light',
        service: 'turn_off',
      },
    ])
  })
})
