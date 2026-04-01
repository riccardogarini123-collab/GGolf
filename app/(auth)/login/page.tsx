'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { createClient } from '@/lib/supabase/client'

type LoginForm = {
  email: string
  password: string
}

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [serverError, setServerError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>()

  const onSubmit = async (data: LoginForm) => {
    setServerError(null)
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      setServerError('Email o password non corretti. Riprova.')
      setLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <div
      className="w-full max-w-sm rounded-2xl p-8"
      style={{
        background: 'var(--bg)',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border)',
      }}
    >
      {/* Logo */}
      <div className="text-center mb-8">
        <div
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
          style={{ background: 'var(--green-dark)' }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="12" r="1" fill="white" />
            <path d="M5 17c1-4 4-7 7-7s6 3 7 7" />
            <path d="M12 3c-1.5 2-2 4.5-1 7" />
            <path d="M12 3c1.5 2 4 4 5.5 5" />
          </svg>
        </div>
        <h1
          className="text-2xl font-bold tracking-tight"
          style={{ fontFamily: "'Playfair Display', serif", color: 'var(--green-dark)' }}
        >
          GreenMatch
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          Accedi al tuo account
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Email */}
        <div className="mb-4">
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-wide mb-2"
            style={{ color: 'var(--muted)' }}
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nome@esempio.it"
            className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors"
            style={{
              background: 'var(--bg2)',
              border: errors.email ? '1.5px solid var(--red)' : '1px solid var(--border)',
              color: 'var(--text)',
            }}
            {...register('email', {
              required: "L'email è obbligatoria",
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Email non valida' },
            })}
          />
          {errors.email && (
            <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="mb-6">
          <label
            htmlFor="password"
            className="block text-xs font-semibold uppercase tracking-wide mb-2"
            style={{ color: 'var(--muted)' }}
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors"
            style={{
              background: 'var(--bg2)',
              border: errors.password ? '1.5px solid var(--red)' : '1px solid var(--border)',
              color: 'var(--text)',
            }}
            {...register('password', {
              required: 'La password è obbligatoria',
              minLength: { value: 6, message: 'Minimo 6 caratteri' },
            })}
          />
          {errors.password && (
            <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Server error */}
        {serverError && (
          <div
            className="rounded-xl px-4 py-3 text-sm mb-4"
            style={{ background: 'var(--red-light)', color: 'var(--red)' }}
          >
            {serverError}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-60"
          style={{ background: 'var(--green-dark)' }}
        >
          {loading ? 'Accesso in corso...' : 'Accedi'}
        </button>
      </form>

      {/* Footer */}
      <p className="text-center text-sm mt-6" style={{ color: 'var(--muted)' }}>
        Non hai un account?{' '}
        <Link
          href="/register"
          className="font-semibold"
          style={{ color: 'var(--green-dark)' }}
        >
          Registrati
        </Link>
      </p>
    </div>
  )
}
