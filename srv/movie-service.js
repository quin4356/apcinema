import cds from '@sap/cds'

const GAP = 25 // minutes between two screenings in the same hall
const iso = (date) => new Date(date).toISOString().slice(0, 19) + 'Z'
const plus = (date, minutes) => iso(new Date(date).getTime() + minutes * 60000)
const endAt = (startAt, duration) => plus(startAt, duration)
const clash = (a, b) => a.hall_ID === b.hall_ID && a.startAt < plus(b.endAt, GAP) && plus(a.endAt, GAP) > b.startAt
const overlapInDb = (s) => SELECT.one.from('apcinema.Screenings').columns('ID')
  .where({ hall_ID: s.hall_ID, startAt: { '<': plus(s.endAt, GAP) }, endAt: { '>': plus(s.startAt, -GAP) }, ID: { '!=': s.ID } })
const OVERLAP = 'Screening needs at least 25 minutes before and after other screenings in the same hall.'
const PAST = 'Only screenings in the future can be changed or deleted.'
const FUTURE = 'A screening must start in the future.'

export async function checkScreening (req) {
  const { Screenings, Movies } = cds.entities('apcinema')
  const old = req.event === 'UPDATE' ? await SELECT.one.from(Screenings, req.data.ID) : {}
  if (old?.startAt && old.startAt <= iso(Date.now())) return req.error(409, PAST)
  const s = { ...old, ...req.data }
  if (!s.startAt) return
  const movie = await SELECT.one.from(Movies, s.movie_ID).columns('duration')
  if (!movie) return req.error(400, 'Screening needs an existing movie.')
  s.startAt = req.data.startAt = iso(s.startAt)
  if (s.startAt <= iso(Date.now())) return req.error(400, FUTURE)
  s.endAt = req.data.endAt = endAt(s.startAt, movie.duration)
  if (await overlapInDb(s)) return req.error(409, OVERLAP)
  if (old?.hall_ID && s.hall_ID !== old.hall_ID) {
    const { soldTickets } = await SELECT.one.from('apcinema.ScreeningSeats', s.ID).columns('soldTickets')
    const hall = await SELECT.one.from('apcinema.Halls', s.hall_ID).columns('capacity')
    if (hall && soldTickets > hall.capacity) return req.error(409, `${soldTickets} tickets are sold, but this hall has only ${hall.capacity} seats.`)
  }
}

export async function checkScreeningDelete (req) {
  const screening = await SELECT.one.from('apcinema.Screenings', req.data.ID).columns('startAt')
  if (screening && screening.startAt <= iso(Date.now())) return req.error(409, PAST)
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
      if (s.startAt <= iso(Date.now())) return req.error(400, FUTURE)
      s.endAt = endAt(s.startAt, duration)
      if (screenings.slice(0, i).some(o => clash(o, s)) || await overlapInDb(s)) return req.error(409, OVERLAP)
    }
  })

  this.before ('UPDATE', Movies, (req) => {
    if (req.data.screenings || req.data.duration !== undefined)
      return req.error(400, 'Duration and screenings cannot be changed via the movie.')
  })

  this.before (['CREATE', 'UPDATE'], Screenings, checkScreening)

  this.before ('DELETE', Movies, async (req) => {
    if (await SELECT.one.from(Orders).columns('ID').where({ 'screening.movie_ID': req.data.ID }))
      return req.error(409, 'Movie has screenings with orders and cannot be deleted.')
  })

  this.before ('DELETE', Screenings, checkScreeningDelete)

  this.on ('me', (req) => ({ id: req.user.id, isManager: req.user.is('Manager') }))

  return super.init()
}}