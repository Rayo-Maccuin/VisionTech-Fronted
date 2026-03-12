const axios = {
  create: jest.fn(() => axios),
  post: jest.fn(),
  get: jest.fn(),
  put: jest.fn(),
  delete: jest.fn()
}

export default axios

