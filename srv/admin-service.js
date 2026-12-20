import cds from '@sap/cds'

export class AdminService extends cds.ApplicationService { init() {

  const { Genres, Languages, AgeRatings, TicketTypes } = cds.entities('AdminService')
  const { Movies, OrderItems } = cds.entities('apcinema')

  // A code that is still in use cannot be deleted
  const refuseIfUsed = (codeList, entity, column) =>
    this.before ('DELETE', codeList, async (req) => {
      const { code } = req.params[0]
      const used = await SELECT.one.from(entity).columns('ID').where({ [column]: code })
      if (used) return req.reject(409, `'${code}' is still in use and cannot be deleted.`)
    })
  refuseIfUsed(Genres, Movies, 'genre_code')
  refuseIfUsed(Languages, Movies, 'language_code')
  refuseIfUsed(AgeRatings, Movies, 'ageRating_code')
  refuseIfUsed(TicketTypes, OrderItems, 'ticketType_code')

  // A code can exist only once
  this.before ('CREATE', [Genres, Languages, AgeRatings, TicketTypes], async (req) => {
    const { code } = req.data
    const exists = await SELECT.one.from(req.target).columns('code').where({ code })
    if (exists) return req.reject(409, `'${code}' already exists.`)
  })

  return super.init()
}}