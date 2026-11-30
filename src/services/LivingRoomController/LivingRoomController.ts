import Service from '../Service'
import Entity from '../../entities/Entity'
import LightPreset from '../../helpers/LightPreset'
import Entities from '../../configs/entities.config'

class LivingRoomController extends Service {
  private remote = Entity.aqaraOppleRemote(Entities.sensor.remote.livingRoom)
  private cabinetLight = Entity.monoLight(Entities.light.livingRoom.cabinet)
  private tableLight = Entity.monoLight(Entities.light.livingRoom.table)
  private tvLight = Entity.monoLight(Entities.light.livingRoom.tv)
  private backSection = Entity.monoLight(
    Entities.light.livingRoom.ceilingBackSection,
  )
  private frontSection = Entity.monoLight(
    Entities.light.livingRoom.ceilingFrontSection,
  )

  constructor() {
    super('livingRoomController')

    const backCeilingPreset = new LightPreset([
      { entity: this.backSection, levels: [160, 70, 220] },
      { entity: this.frontSection, levels: [0, 0, 0] },
    ])
    this.remote.onSinglePress(1, () => backCeilingPreset.toggleLevel(1))
    this.remote.onDoublePress(1, () => backCeilingPreset.toggleLevel(2))
    this.remote.onHoldPress(1, () => backCeilingPreset.toggleLevel(3))

    const fullCeilingPreset = new LightPreset([
      { entity: this.frontSection, levels: [160, 80, 255] },
      { entity: this.backSection, levels: [160, 80, 255] },
    ])
    this.remote.onSinglePress(2, () => fullCeilingPreset.toggleLevel(1))
    this.remote.onDoublePress(2, () => fullCeilingPreset.toggleLevel(2))
    this.remote.onHoldPress(2, () => fullCeilingPreset.toggleLevel(3))

    const tvPreset = new LightPreset([
      { entity: this.tvLight, levels: [255, 255, 255] },
    ])
    this.remote.onSinglePress(3, () => tvPreset.toggleLevel(1))
    this.remote.onDoublePress(3, () => tvPreset.toggleLevel(2))
    this.remote.onHoldPress(3, () => tvPreset.toggleLevel(3))

    const tablePreset = new LightPreset([
      { entity: this.tableLight, levels: [90, 160, 255] },
    ])
    this.remote.onSinglePress(4, () => tablePreset.toggleLevel(1))
    this.remote.onDoublePress(4, () => tablePreset.toggleLevel(2))
    this.remote.onHoldPress(4, () => tablePreset.toggleLevel(3))

    const cabinetPreset = new LightPreset([
      { entity: this.cabinetLight, levels: [200, 60, 255] },
    ])
    this.remote.onSinglePress(5, () => cabinetPreset.toggleLevel(1))
    this.remote.onDoublePress(5, () => cabinetPreset.toggleLevel(2))
    this.remote.onHoldPress(5, () => cabinetPreset.toggleLevel(3))

    this.remote.onAnyShortPressCount(6, () => this.turnOffAllLights())
  }

  public turnOffAllLights() {
    this.tableLight.turnOff([
      this.tvLight.entityId,
      this.backSection.entityId,
      this.frontSection.entityId,
      this.cabinetLight.entityId,
    ])
  }
}

export default LivingRoomController
