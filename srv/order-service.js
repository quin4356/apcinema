import cds from '@sap/cds'

export class OrderService extends cds.ApplicationService { init() {

  const { Orders, TicketTypes, Products } = cds.entities('OrderService')

  this.before ('CREATE', Orders, async (req) => {
    const { items } = req.data
    if (!items?.length) return req.error(400, 'An order needs at least one item.')
    let total = 0
    for (const item of items) {
      const ticketType = item.ticketType_code ?? item.ticketType?.code
      const product = item.product_ID ?? item.product?.ID
      if (!!ticketType === !!product) return req.error(400, 'Each order item needs exactly one ticket type or product.')
      const row = ticketType
        ? await SELECT.one.from(TicketTypes, ticketType).columns('price', 'currency_code')
        : await SELECT.one.from(Products, product).columns('price', 'currency_code')
      if (!row) return req.error(400, 'Unknown ticket type or product.')
      item.unitPrice = row.price
      total += Number(row.price) * item.quantity
      req.data.currency_code = row.currency_code
    }
    req.data.total = Math.round(total * 100) / 100
  })
  return super.init()
}}