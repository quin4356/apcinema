import cds from '@sap/cds'

export class MovieService extends cds.ApplicationService { init() {

  const { Movies } = cds.entities('MovieService')

  this.before ('CREATE', Movies, async (req) => {
    if (!req.data.screenings?.length) return req.error(400, 'A new movie needs at least one screening.')
  })

  return super.init()
}}