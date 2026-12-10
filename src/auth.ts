import { ref } from 'vue'

type Role = 'CUSTOMER' | 'SELLER' | 'ADMIN'
export interface AuthUser { id: string; name: string; email: string; role: Role }
const base = (import.meta.env.VITE_AUTH_API_URL || '').trim().replace(/\/$/, '')
export const currentUser = ref<AuthUser | null>(null)
export async function authRequest(path: string, body?: object) {
  const response = await fetch(`${base}/api/auth/${path}`, { method: body ? 'POST' : 'GET', credentials: 'include', ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) })
  const result = await response.json().catch(() => ({})) as { user?: AuthUser; error?: string }
  if (!response.ok) throw new Error(result.error || 'Não foi possível conectar à conta.')
  return result
}
export async function refreshSession() { try { currentUser.value = (await authRequest('me')).user || null } catch { currentUser.value = null } }
export async function signOut() { await authRequest('logout', {}); currentUser.value = null }
