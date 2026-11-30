import LightEntity from '../entities/LightEntity'

const BRIGHTNESS_TOLERANCE = 3
const TEMPERATURE_TOLERANCE_KELVINS = 50

export type LightLevel =
  | number
  | { brightness: number; temperatureInKelvins: number }

export type LightPresetTarget = {
  entity: LightEntity
  levels: readonly LightLevel[]
}

type LevelSettings = {
  brightness: number
  temperatureInKelvins?: number
}

type SelectedTarget = {
  entity: LightEntity
  settings: LevelSettings
}

class LightPreset {
  private readonly targets: {
    entity: LightEntity
    levels: LevelSettings[]
  }[]
  private readonly levelCount: number

  constructor(targets: readonly LightPresetTarget[]) {
    if (!targets.length || !targets[0].levels.length) {
      throw new Error('A light preset requires lights and at least one level')
    }
    this.levelCount = targets[0].levels.length
    const entityIds = new Set<string>()
    this.targets = targets.map(({ entity, levels }) => {
      if (entityIds.has(entity.entityId)) {
        throw new Error(`Duplicate light in preset: ${entity.entityId}`)
      }
      entityIds.add(entity.entityId)
      if (levels.length !== this.levelCount) {
        throw new Error('All lights in a preset must have the same level count')
      }
      return {
        entity,
        levels: levels.map((level) => {
          const settings: LevelSettings =
            typeof level === 'number' ? { brightness: level } : { ...level }
          if (
            !Number.isInteger(settings.brightness) ||
            settings.brightness < 0 ||
            settings.brightness > 255
          ) {
            throw new RangeError(
              'Light brightness must be an integer from 0 to 255',
            )
          }
          if (settings.temperatureInKelvins !== undefined) {
            if (entity.lightType !== 'cct') {
              throw new Error(
                `Light does not support temperature: ${entity.entityId}`,
              )
            }
            if (
              !Number.isInteger(settings.temperatureInKelvins) ||
              settings.temperatureInKelvins <= 0
            ) {
              throw new RangeError(
                'Light temperature must be a positive integer',
              )
            }
          }
          return settings.brightness === 0 ? { brightness: 0 } : settings
        }),
      }
    })
  }

  /** Levels are numbered from 1. A fully matching preset is switched off. */
  public toggleLevel(level: number): void {
    const targets = this.selectTargets(level)
    const matches = targets.every(({ entity, settings }) => {
      if (entity.isUnavailable) return false
      if (settings.brightness === 0) return entity.isOff

      const brightnessMatches =
        Math.abs(entity.brightness - settings.brightness) <=
        BRIGHTNESS_TOLERANCE
      const temperatureMatches =
        settings.temperatureInKelvins === undefined ||
        Math.abs(entity.temperatureInKelvins - settings.temperatureInKelvins) <=
          TEMPERATURE_TOLERANCE_KELVINS

      return entity.isOn && brightnessMatches && temperatureMatches
    })
    this.applyTargets(
      matches
        ? targets.map(({ entity }) => ({ entity, settings: { brightness: 0 } }))
        : targets,
    )
  }

  /** Always apply the requested level, even when the lights already match. */
  public applyLevel(level: number): void {
    this.applyTargets(this.selectTargets(level))
  }

  private selectTargets(level: number): SelectedTarget[] {
    if (!Number.isInteger(level) || level < 1 || level > this.levelCount) {
      throw new RangeError(
        `Light level must be an integer from 1 to ${this.levelCount}`,
      )
    }
    return this.targets.map(({ entity, levels }) => ({
      entity,
      settings: levels[level - 1],
    }))
  }

  private applyTargets(targets: SelectedTarget[]): void {
    const groups = new Map<
      string,
      { settings: LevelSettings; entities: LightEntity[] }
    >()
    targets.forEach(({ entity, settings }) => {
      // Filter before batching so an unavailable leader cannot block other lights.
      if (entity.isUnavailable) return
      const key = `${settings.brightness}:${
        settings.temperatureInKelvins ?? ''
      }`
      const group = groups.get(key)
      if (group) {
        group.entities.push(entity)
      } else {
        groups.set(key, { settings, entities: [entity] })
      }
    })
    groups.forEach(({ settings, entities: [first, ...others] }) => {
      const extraEntities = others.map((entity) => entity.entityId)
      if (settings.brightness === 0) {
        first.turnOff(extraEntities)
      } else if (settings.temperatureInKelvins !== undefined) {
        first.setTemperature(
          settings.temperatureInKelvins,
          settings.brightness,
          {
            extraEntities,
          },
        )
      } else {
        first.setBrightness(settings.brightness, { extraEntities })
      }
    })
  }
}

export default LightPreset
