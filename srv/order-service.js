import cds from '@sap/cds'

export class OrderService extends cds.ApplicationService { init() {

  const { Orders, TicketTypes, Products } = cds.entities('OrderService')
  const { Screenings, ScreeningSeats } = cds.entities('apcinema')

  this.before ('CREATE', Orders, async (req) => {
    const { items } = req.data
    if (!items?.length) return req.error(400, 'An order needs at least one item.')
    let total = 0, tickets = 0
    for (const item of items) {
      const ticketType = item.ticketType_code ?? item.ticketType?.code
      const product = item.product_ID ?? item.product?.ID
      if (!!ticketType === !!product) return req.error(400, 'Each order item needs exactly one ticket type or product.')
      const row = ticketType
        ? await SELECT.one.from(TicketTypes, ticketType).columns('price', 'currency_code')
        : await SELECT.one.from(Products, product).columns('price', 'currency_code')
      if (!row) return req.error(400, 'Unknown ticket type or product.')
      item.unitPrice = row.price
      if (ticketType) tickets += item.quantity
      total += Number(row.price) * item.quantity
      req.data.currency_code = row.currency_code
    }
    req.data.total = Math.round(total * 100) / 100

    const screeningID = req.data.screening_ID ?? req.data.screening?.ID
    const screening = await SELECT.one.from(Screenings, screeningID).columns('startAt')
    if (!screening) return req.error(400, 'Unknown screening.')
    if (new Date(screening.startAt) <= new Date()) return req.error(409, 'This screening has already started.')
    const seats = await SELECT.one.from(ScreeningSeats, screeningID).columns('freeSeats')
    if (tickets > seats.freeSeats) return req.error(409, `Only ${seats.freeSeats} seats left for this screening.`)
  })

  // Pay an order: only Draft becomes Paid
  this.on ('pay', Orders, async (req) => {
    const { ID } = req.params[0]
    const order = await SELECT.one.from(Orders, ID).columns('status_code')
    if (!order) return req.reject(404, 'Unknown order.')
    if (order.status_code !== 'DRAFT') return req.reject(409, 'This order is already paid.')
    await UPDATE(Orders, ID).with({ status_code: 'PAID' })
    return SELECT.one.from(Orders, ID)
  })

  return super.init()
}}