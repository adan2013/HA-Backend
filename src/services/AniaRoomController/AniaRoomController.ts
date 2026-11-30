import Service from '../Service'
import Entity from '../../entities/Entity'
import Entities from '../../configs/entities.config'
import LightPreset from '../../helpers/LightPreset'

class AniaRoomController extends Service {
  private bedRemote = Entity.tuyaRemote(Entities.sensor.remote.aniaBed)
  private bedLight = Entity.cctLight(Entities.light.aniaRoom.bedLamp)

  constructor() {
    super('aniaRoomController')
    const daylight = new LightPreset([
      {
        entity: this.bedLight,
        levels: [
          { brightness: 175, temperatureInKelvins: 4500 },
          { brightness: 255, temperatureInKelvins: 4500 },
        ],
      },
    ])
    const warm = new LightPreset([
      {
        entity: this.bedLight,
        levels: [
          { brightness: 90, temperatureInKelvins: 2000 },
          { brightness: 25, temperatureInKelvins: 2000 },
        ],
      },
    ])
    this.bedRemote.onSinglePress(1, () => daylight.toggleLevel(1))
    this.bedRemote.onDoublePress(1, () => daylight.toggleLevel(2))
    this.bedRemote.onSinglePress(2, () => warm.toggleLevel(1))
    this.bedRemote.onDoublePress(2, () => warm.toggleLevel(2))
    this.bedRemote.onAnyShortPressCount(4, () => this.bedLight.turnOff())
  }
}

export default AniaRoomController
