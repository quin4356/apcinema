import cds from '@sap/cds'
import { checkScreening, checkScreeningDelete } from './movie-service.js'

export class PlanningService extends cds.ApplicationService { init() {

  const { Screenings } = cds.entities('PlanningService')

  this.before (['CREATE', 'UPDATE'], Screenings, checkScreening)
  this.before ('DELETE', Screenings, checkScreeningDelete)

  return super.init()
}}