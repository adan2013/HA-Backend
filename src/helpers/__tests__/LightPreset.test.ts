import LightPreset, { LightLevel } from '../LightPreset'
import Entity from '../../entities/Entity'
import { serviceCall } from '../../events/events'
import { emitStateUpdate, mockEntity } from '../../utils/testUtils'

const firstId = 'light.first'
const secondId = 'light.second'
const cctId = 'light.cct'

const on = (
  ids: string[],
  brightness: number,
  temperatureInKelvins?: number,
) => ({
  entityId: ids,
  domain: 'light',
  service: 'turn_on',
  data: {
    brightness,
    ...(temperatureInKelvins === undefined
      ? {}
      : { color_temp_kelvin: temperatureInKelvins }),
  },
})

const off = (...ids: string[]) => ({
  entityId: ids,
  domain: 'light',
  service: 'turn_off',
})

describe('LightPreset', () => {
  const serviceCallMock = jest.fn()

  beforeEach(() => {
    serviceCallMock.mockClear()
    serviceCall.on(serviceCallMock)
    mockEntity(firstId, 'off')
    mockEntity(secondId, 'off')
    mockEntity(cctId, 'off')
  })

  afterEach(() => serviceCall.resetListeners())

  const createPair = (firstLevels = [70], secondLevels = [80]) =>
    new LightPreset([
      { entity: Entity.monoLight(firstId), levels: firstLevels },
      { entity: Entity.monoLight(secondId), levels: secondLevels },
    ])

  it('supports more than three levels with separate brightness for each light', () => {
    const preset = createPair([10, 20, 30, 70], [20, 40, 60, 80])

    preset.toggleLevel(4)

    expect(serviceCallMock.mock.calls).toEqual([
      [on([firstId], 70)],
      [on([secondId], 80)],
    ])
  })

  it('turns the whole group off when every light matches within brightness tolerance', () => {
    const preset = createPair()
    emitStateUpdate(firstId, 'on', { brightness: 67 })
    emitStateUpdate(secondId, 'on', { brightness: 83 })

    preset.toggleLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([[off(firstId, secondId)]])
  })

  it('reapplies the whole level when only part of the group matches', () => {
    const preset = createPair()
    emitStateUpdate(firstId, 'on', { brightness: 70 })
    emitStateUpdate(secondId, 'on', { brightness: 30 })

    preset.toggleLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([
      [on([firstId], 70)],
      [on([secondId], 80)],
    ])
  })

  it('applies a level outside brightness tolerance instead of turning off', () => {
    const preset = createPair()
    emitStateUpdate(firstId, 'on', { brightness: 66 })
    emitStateUpdate(secondId, 'on', { brightness: 80 })

    preset.toggleLevel(1)

    expect(serviceCallMock).toHaveBeenCalledWith(on([firstId], 70))
    expect(serviceCallMock).toHaveBeenCalledWith(on([secondId], 80))
  })

  it('does not mistake stale brightness on an off light for a matching level', () => {
    const preset = createPair()
    emitStateUpdate(firstId, 'off', { brightness: 70 })
    emitStateUpdate(secondId, 'on', { brightness: 80 })

    preset.toggleLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([
      [on([firstId], 70)],
      [on([secondId], 80)],
    ])
  })

  it('requires zero targets to be off before toggling the group off', () => {
    const preset = createPair([70], [0])
    emitStateUpdate(firstId, 'on', { brightness: 70 })
    emitStateUpdate(secondId, 'on', { brightness: 0 })

    preset.toggleLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([
      [on([firstId], 70)],
      [off(secondId)],
    ])
    emitStateUpdate(secondId, 'off', { brightness: 200 })
    serviceCallMock.mockClear()

    preset.toggleLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([[off(firstId, secondId)]])
  })

  it('allows the same light to be off on one level and on on another', () => {
    const preset = createPair([70, 90], [0, 100])

    preset.applyLevel(1)
    expect(serviceCallMock).toHaveBeenCalledWith(off(secondId))
    serviceCallMock.mockClear()

    preset.applyLevel(2)
    expect(serviceCallMock.mock.calls).toEqual([
      [on([firstId], 90)],
      [on([secondId], 100)],
    ])
  })

  it('never turns on an all-zero level, even when it already matches', () => {
    const preset = createPair([0], [0])

    preset.toggleLevel(1)
    emitStateUpdate(firstId, 'on', { brightness: 70 })
    preset.toggleLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([
      [off(firstId, secondId)],
      [off(firstId, secondId)],
    ])
  })

  it('batches identical settings into a single service call', () => {
    const preset = createPair([80], [80])

    preset.applyLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([[on([firstId, secondId], 80)]])
  })

  it('matches both brightness and temperature and sends them together', () => {
    const preset = new LightPreset([
      {
        entity: Entity.cctLight(cctId),
        levels: [{ brightness: 90, temperatureInKelvins: 2000 }],
      },
    ])
    emitStateUpdate(cctId, 'on', { brightness: 90, color_temp_kelvin: 4500 })

    preset.toggleLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([[on([cctId], 90, 2000)]])
    emitStateUpdate(cctId, 'on', { brightness: 91, color_temp_kelvin: 2000 })
    serviceCallMock.mockClear()

    preset.toggleLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([[off(cctId)]])
  })

  it.each([1950, 2050])(
    'turns off at the temperature tolerance boundary of %s K',
    (temperature) => {
      const preset = new LightPreset([
        {
          entity: Entity.cctLight(cctId),
          levels: [{ brightness: 90, temperatureInKelvins: 2000 }],
        },
      ])
      emitStateUpdate(cctId, 'on', {
        brightness: 90,
        color_temp_kelvin: temperature,
      })

      preset.toggleLevel(1)

      expect(serviceCallMock.mock.calls).toEqual([[off(cctId)]])
    },
  )

  it.each([1949, 2051])(
    'reapplies the level just outside temperature tolerance at %s K',
    (temperature) => {
      const preset = new LightPreset([
        {
          entity: Entity.cctLight(cctId),
          levels: [{ brightness: 90, temperatureInKelvins: 2000 }],
        },
      ])
      emitStateUpdate(cctId, 'on', {
        brightness: 90,
        color_temp_kelvin: temperature,
      })

      preset.toggleLevel(1)

      expect(serviceCallMock.mock.calls).toEqual([[on([cctId], 90, 2000)]])
    },
  )

  it('does not compare temperature for a brightness-only level', () => {
    const preset = new LightPreset([
      { entity: Entity.cctLight(cctId), levels: [90] },
    ])
    emitStateUpdate(cctId, 'on', { brightness: 90, color_temp_kelvin: 4500 })

    preset.toggleLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([[off(cctId)]])
  })

  it('batches CCT settings separately from brightness-only settings', () => {
    const preset = new LightPreset([
      { entity: Entity.monoLight(firstId), levels: [90] },
      {
        entity: Entity.cctLight(cctId),
        levels: [{ brightness: 90, temperatureInKelvins: 2000 }],
      },
      {
        entity: Entity.cctLight(secondId),
        levels: [{ brightness: 90, temperatureInKelvins: 2000 }],
      },
    ])

    preset.applyLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([
      [on([firstId], 90)],
      [on([cctId, secondId], 90, 2000)],
    ])
  })

  it('applyLevel keeps a matching group on instead of toggling it off', () => {
    const preset = new LightPreset([
      { entity: Entity.monoLight(firstId), levels: [80] },
      {
        entity: Entity.cctLight(cctId),
        levels: [{ brightness: 90, temperatureInKelvins: 2000 }],
      },
    ])
    emitStateUpdate(firstId, 'on', { brightness: 80 })
    emitStateUpdate(cctId, 'on', { brightness: 90, color_temp_kelvin: 2000 })

    preset.applyLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([
      [on([firstId], 80)],
      [on([cctId], 90, 2000)],
    ])
  })

  it.each(['unavailable', 'unknown'])(
    'applies to available lights when the first target is %s',
    (state) => {
      const preset = createPair([80], [80])
      emitStateUpdate(firstId, state)
      emitStateUpdate(secondId, 'on', { brightness: 80 })

      preset.toggleLevel(1)

      expect(serviceCallMock.mock.calls).toEqual([[on([secondId], 80)]])
    },
  )

  it('does not let a light without an initial state block an available light', () => {
    const preset = new LightPreset([
      { entity: Entity.monoLight('light.missing'), levels: [80] },
      { entity: Entity.monoLight(secondId), levels: [80] },
    ])

    preset.applyLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([[on([secondId], 80)]])
  })

  it('sends no commands when all targets are unavailable', () => {
    const preset = createPair()
    emitStateUpdate(firstId, 'unavailable')
    emitStateUpdate(secondId, 'unknown')

    preset.toggleLevel(1)
    preset.applyLevel(1)

    expect(serviceCallMock).not.toHaveBeenCalled()
  })

  it('uses observed state rather than remembering the last selected level', () => {
    const entity = Entity.monoLight(firstId)
    const firstPreset = new LightPreset([{ entity, levels: [70, 70] }])
    const secondPreset = new LightPreset([{ entity, levels: [90] }])
    firstPreset.applyLevel(1)
    emitStateUpdate(firstId, 'on', { brightness: 70 })
    serviceCallMock.mockClear()

    firstPreset.toggleLevel(2)
    expect(serviceCallMock.mock.calls).toEqual([[off(firstId)]])
    emitStateUpdate(firstId, 'on', { brightness: 90 })
    serviceCallMock.mockClear()

    secondPreset.toggleLevel(1)
    expect(serviceCallMock.mock.calls).toEqual([[off(firstId)]])
  })

  it('rejects empty configurations, uneven levels and repeated entity IDs', () => {
    const first = Entity.monoLight(firstId)
    const second = Entity.monoLight(secondId)
    expect(() => new LightPreset([])).toThrow()
    expect(() => new LightPreset([{ entity: first, levels: [] }])).toThrow()
    expect(
      () =>
        new LightPreset([
          { entity: first, levels: [50] },
          { entity: second, levels: [50, 80] },
        ]),
    ).toThrow()
    expect(
      () =>
        new LightPreset([
          { entity: first, levels: [50] },
          { entity: Entity.monoLight(firstId), levels: [80] },
        ]),
    ).toThrow()
    expect(serviceCallMock).not.toHaveBeenCalled()
  })

  it.each([-1, 256, 1.5, NaN, Infinity])(
    'rejects invalid brightness %s',
    (brightness) => {
      expect(
        () =>
          new LightPreset([
            { entity: Entity.monoLight(firstId), levels: [brightness] },
          ]),
      ).toThrow(RangeError)
      expect(
        () =>
          new LightPreset([
            {
              entity: Entity.cctLight(cctId),
              levels: [{ brightness, temperatureInKelvins: 2000 }],
            },
          ]),
      ).toThrow(RangeError)
    },
  )

  it.each([0, -1, 1.5, NaN, Infinity])(
    'rejects invalid temperature %s',
    (temperatureInKelvins) => {
      expect(
        () =>
          new LightPreset([
            {
              entity: Entity.cctLight(cctId),
              levels: [{ brightness: 90, temperatureInKelvins }],
            },
          ]),
      ).toThrow(RangeError)
    },
  )

  it('rejects temperature settings for lights that do not support CCT', () => {
    expect(
      () =>
        new LightPreset([
          {
            entity: Entity.monoLight(firstId),
            levels: [{ brightness: 90, temperatureInKelvins: 2000 }],
          },
        ]),
    ).toThrow('does not support temperature')
  })

  it.each([0, -1, 1.5, NaN, Infinity, 3])(
    'rejects invalid level %s before sending any command',
    (level) => {
      const preset = createPair([70, 90], [80, 100])

      expect(() => preset.toggleLevel(level)).toThrow(RangeError)
      expect(() => preset.applyLevel(level)).toThrow(RangeError)
      expect(serviceCallMock).not.toHaveBeenCalled()
    },
  )

  it('copies configuration so later caller mutations cannot bypass validation', () => {
    const settings = { brightness: 90, temperatureInKelvins: 2000 }
    const levels: LightLevel[] = [settings]
    const preset = new LightPreset([{ entity: Entity.cctLight(cctId), levels }])
    settings.brightness = -1
    levels.push(100)

    preset.applyLevel(1)

    expect(serviceCallMock.mock.calls).toEqual([[on([cctId], 90, 2000)]])
    expect(() => preset.applyLevel(2)).toThrow(RangeError)
  })
})
