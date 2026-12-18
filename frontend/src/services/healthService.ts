import { api } from '../lib/api'

export async function checkApiHealth(): Promise<unknown> {
  const { data } = await api.get('/health')
  return data
}