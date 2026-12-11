import cds from '@sap/cds'

export class OrderService extends cds.ApplicationService { init() {

  const { Orders } = cds.entities('OrderService')

  this.before ('CREATE', Orders, async (req) => {
    const { items } = req.data
    if (!items?.length) return req.error(400, 'An order needs at least one item.')
    for (const item of items) {
      const isTicket = !!(item.ticketType_code ?? item.ticketType?.code)
      const isProduct = !!(item.product_ID ?? item.product?.ID)
      if (isTicket === isProduct) return req.error(400, 'Each order item needs exactly one ticket type or product.')
    }
  })
  return super.init()
}}