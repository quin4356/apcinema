import cds from '@sap/cds'

export class OrderService extends cds.ApplicationService { init() {

  const { Orders } = cds.entities('OrderService')

  this.before ('CREATE', Orders, async (req) => {
    if (!req.data.items?.length) return req.error(400, 'An order needs at least one item.')
  })

  return super.init()
}}