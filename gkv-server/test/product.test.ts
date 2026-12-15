import request from 'supertest'
import app from '../index'

jest.mock('../src/models/ProductModel', () => ({
  count: jest.fn().mockResolvedValue(1),
  findAll: jest.fn().mockResolvedValue([{ id: 7, name: 'Gas 12kg' }]),
}))

describe('GET /api/products', () => {
  it('returns a paginated list of products', async () => {
    const res = await request(app).get('/api/products')
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({totalItems: 1, data: [{id: 7, name: 'Gas 12kg'}]})
  })
})
