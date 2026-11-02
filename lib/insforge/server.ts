import { createClient } from '@insforge/sdk'
import { cookies } from 'next/headers'

const accessCookie = 'insforge_access_token'
const refreshCookie = 'insforge_refresh_token'

const authCookieOptions = {
  httpOnly: true,
  path: '/',
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production'
}

export function createInsForgeServerClient(accessToken?: string) {
  return createClient({
    anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
    baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
    edgeFunctionToken: accessToken,
    isServerMode: true
  })
}

// When `persist` is false, cookies are session cookies and are cleared when the browser closes.
export async function setAuthCookies(accessToken: string, refreshToken: string, persist = true) {
  const cookieStore = await cookies()
  cookieStore.set(accessCookie, accessToken, { ...authCookieOptions, ...(persist && { maxAge: 60 * 15 }) })
  cookieStore.set(refreshCookie, refreshToken, { ...authCookieOptions, ...(persist && { maxAge: 60 * 60 * 24 * 7 }) })
}

export async function clearAuthCookies() {
  const cookieStore = await cookies()
  cookieStore.delete(accessCookie)
  cookieStore.delete(refreshCookie)
}

export async function getAccessToken(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get(accessCookie)?.value ?? null
}

export async function getCurrentUser() {
  const accessToken = await getAccessToken()
  if (!accessToken) return null

  const insforge = createInsForgeServerClient(accessToken)
  const { data, error } = await insforge.auth.getCurrentUser()
  if (error || !data?.user) return null

  return data.user
}
