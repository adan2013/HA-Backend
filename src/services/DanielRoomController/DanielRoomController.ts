import Service from '../Service'
import Entity from '../../entities/Entity'
import Entities from '../../configs/entities.config'
import { webSocketMessage } from '../../events/events'
import WS_CMD from '../../connectors/wsCommands'
import LightPreset from '../../helpers/LightPreset'

const externalButtons = {
  danielRoom: {
    off: '3_single',
  },
  kitchen: {
    on: '2_single',
    off: '3_single',
  },
  livingRoom: {
    on: '2_double',
    off: '6_single',
  },
}

class DanielRoomController extends Service {
  private bedRemote = Entity.tuyaRemote(Entities.sensor.remote.danielBed)
  private bedLight = Entity.cctLight(Entities.light.danielRoom.bedLamp)
  private shelvesLight = Entity.monoLight(Entities.light.danielRoom.shelves)
  private bedPreset = new LightPreset([
    {
      entity: this.bedLight,
      levels: [
        { brightness: 90, temperatureInKelvins: 2000 },
        { brightness: 175, temperatureInKelvins: 4500 },
      ],
    },
  ])
  private shelvesPreset = new LightPreset([
    { entity: this.shelvesLight, levels: [102, 178] },
  ])

  constructor() {
    super('danielRoomController')
    this.bedRemote.onSinglePress(1, () => this.bedPreset.toggleLevel(1))
    this.bedRemote.onDoublePress(1, () => this.bedPreset.toggleLevel(2))
    this.bedRemote.onSinglePress(3, () => {
      this.bedLight.turnOff()
      this.shelvesLight.turnOff()
    })
    this.bedRemote.onDoublePress(3, () => this.turnOnAllLights())
    this.bedRemote.onHoldPress(3, () => this.turnOffAllLights())
    this.bedRemote.onSinglePress(4, () => this.shelvesPreset.toggleLevel(1))
    this.bedRemote.onDoublePress(4, () => this.shelvesPreset.toggleLevel(2))
  }

  private triggerAnotherRemote(remoteId: string, button: string) {
    webSocketMessage(WS_CMD.incoming.REMOTE_CONTROL).emit({
      message: {
        id: remoteId,
        value: button,
      },
      sendResponse: () => null,
    })
  }

  private turnOnAllLights() {
    this.shelvesPreset.applyLevel(1)
    this.triggerAnotherRemote(
      Entities.sensor.remote.kitchen,
      externalButtons.kitchen.on,
    )
    this.triggerAnotherRemote(
      Entities.sensor.remote.livingRoom,
      externalButtons.livingRoom.on,
    )
  }

  private turnOffAllLights() {
    this.triggerAnotherRemote(
      Entities.sensor.remote.danielBed,
      externalButtons.danielRoom.off,
    )
    this.triggerAnotherRemote(
      Entities.sensor.remote.kitchen,
      externalButtons.kitchen.off,
    )
    this.triggerAnotherRemote(
      Entities.sensor.remote.livingRoom,
      externalButtons.livingRoom.off,
    )
  }
}

export default DanielRoomController
