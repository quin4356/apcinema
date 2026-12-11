import cds from '@sap/cds'

export class OrderService extends cds.ApplicationService { init() {

  const { Orders, TicketTypes, Products, Screenings } = cds.entities('OrderService')
  const { OrderItems } = cds.entities('apcinema')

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

    const screening_ID = req.data.screening_ID ?? req.data.screening?.ID
    const screening = await SELECT.one.from(Screenings, screening_ID).columns('hall.capacity as capacity')
    if (!screening) return req.error(400, 'Unknown screening.')
    const { sold } = await SELECT.one.from(OrderItems).columns('sum(quantity) as sold').where({
      'order.screening_ID': screening_ID, 'order.status_code': { '!=': 'CANCELLED' }, ticketType_code: { '!=': null }
    })
    const free = screening.capacity - (sold ?? 0)
    if (tickets > free) return req.error(409, `Only ${free} seats left for this screening.`)
  })

  return super.init()
}}