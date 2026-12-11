import cds from '@sap/cds'

const iso = (date) => new Date(date).toISOString().slice(0, 19) + 'Z'
const endAt = (startAt, duration) => iso(new Date(startAt).getTime() + duration * 60000)
const clash = (a, b) => a.hall_ID === b.hall_ID && a.startAt < b.endAt && a.endAt > b.startAt
const overlapInDb = (s) => SELECT.one.from('apcinema.Screenings').columns('ID')
  .where({ hall_ID: s.hall_ID, startAt: { '<': s.endAt }, endAt: { '>': s.startAt }, ID: { '!=': s.ID } })
const OVERLAP = 'Screening overlaps with another screening in the same hall.'

export async function checkScreening (req) {
  const { Screenings, Movies } = cds.entities('apcinema')
  const old = req.event === 'UPDATE' ? await SELECT.one.from(Screenings, req.data.ID) : {}
  const s = { ...old, ...req.data }
  if (!s.startAt) return
  const movie = await SELECT.one.from(Movies, s.movie_ID).columns('duration')
  if (!movie) return req.error(400, 'Screening needs an existing movie.')
  s.startAt = req.data.startAt = iso(s.startAt)
  s.endAt = req.data.endAt = endAt(s.startAt, movie.duration)
  if (await overlapInDb(s)) return req.error(409, OVERLAP)
}

export async function checkScreeningDelete (req) {
  if (await SELECT.one.from('apcinema.Orders').columns('ID').where({ screening_ID: req.data.ID }))
    return req.error(409, 'Screening has orders and cannot be deleted.')
}


export class MovieService extends cds.ApplicationService { init() {

  const { Movies, Screenings } = cds.entities('MovieService')
  const { Orders } = cds.entities('apcinema')

  this.before ('CREATE', Movies, async (req) => {
    const { screenings, duration } = req.data
    if (!screenings?.length) return req.error(400, 'A new movie needs at least one screening.')
    for (const [i, s] of screenings.entries()) {
      s.startAt = iso(s.startAt)
      s.endAt = endAt(s.startAt, duration)
      if (screenings.slice(0, i).some(o => clash(o, s)) || await overlapInDb(s)) return req.error(409, OVERLAP)
    }
  })

  this.before (['CREATE', 'UPDATE'], Screenings, checkScreening)

  this.before ('DELETE', Movies, async (req) => {
    if (await SELECT.one.from(Orders).columns('ID').where({ 'screening.movie_ID': req.data.ID }))
      return req.error(409, 'Movie has screenings with orders and cannot be deleted.')
  })

  this.before ('DELETE', Screenings, checkScreeningDelete)

  return super.init()
}}