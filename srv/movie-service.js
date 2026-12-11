import cds from '@sap/cds'

export class MovieService extends cds.ApplicationService { init() {

  const { Movies, Screenings } = cds.entities('MovieService')

  const endAt = (startAt, duration) => new Date(new Date(startAt).getTime() + duration * 60000).toISOString()

  this.before ('CREATE', Movies, async (req) => {
    const { screenings, duration } = req.data
    if (!screenings?.length) return req.error(400, 'A new movie needs at least one screening.')
    for (const s of screenings) s.endAt = endAt(s.startAt, duration)
  })

  this.before (['CREATE', 'UPDATE'], Screenings, async (req) => {
    if (!req.data.startAt) return
    const movie_ID = req.data.movie_ID ?? (await SELECT.one.from(Screenings, req.data.ID).columns('movie_ID'))?.movie_ID
    const movie = await SELECT.one.from(Movies, movie_ID).columns('duration')
    if (!movie) return req.error(400, 'Screening needs an existing movie.')
    req.data.endAt = endAt(req.data.startAt, movie.duration)
  })

  return super.init()
}}