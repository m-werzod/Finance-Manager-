'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

const VALID = ['en', 'uz', 'ru']

export async function setLocale(locale: string) {
  if (!VALID.includes(locale)) return
  const jar = await cookies()
  jar.set('NEXT_LOCALE', locale, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })
  revalidatePath('/', 'layout')
}
