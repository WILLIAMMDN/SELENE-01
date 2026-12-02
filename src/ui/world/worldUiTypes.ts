import type { SectorId } from '../../game/missionTypes'
export type Panel =
  | 'tools'
  | 'wardrobe'
  | 'sky'
  | 'observatory-demo'
  | 'lander'
  | 'menu'
  | 'journal'
  | 'lunar-inventory'
  | 'controls'
  | 'tars'
  | 'map'
  | 'scale'
  | 'settings'
  | 'authors'
  | 'graphics'
  | SectorId
  | null
export const OBJECTIVE_NAMES: Record<SectorId, string> = {
  research: 'Habla con la Dra. Vega',
  hangar: 'Construye tu nave',
  control: 'Revisa los recursos',
  launch: 'Prepara el lanzamiento',
  observatory: 'Comparte los resultados',
}
