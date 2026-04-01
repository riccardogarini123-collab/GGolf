'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { createClient } from '@/lib/supabase/client'

type RegisterForm = {
  name: string
  email: string
  password: string
  confirmPassword: string
  handicap: number
  city: string
}

const LEVEL_FROM_HCP = (hcp: number) => {
  if (hcp <= 2) return 'pro'
  if (hcp <= 6) return 'avanzato'
  if (hcp <= 12) return 'intermedio'
  if (hcp <= 18) return 'amatore'
  return 'principiante'
}

const AVATAR_COLORS = [
  '#1A8C68', '#0A4D3A', '#2563EB', '#7C3AED',
  '#BA7517', '#E24B4A', '#0891B2', '#059669',
]

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()
  const [serverError, setServerError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    defaultValues: { handicap: 18, city: 'Milano' },
  })

  const password = watch('password')

  const onSubmit = async (data: RegisterForm) => {
    setServerError(null)
    setLoading(true)

    const initials = data.name
      .trim()
      .split(' ')
      .map((w) => w[0]?.toUpperCase() ?? '')
      .slice(0, 2)
      .join('')

    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
    const level = LEVEL_FROM_HCP(Number(data.handicap))

    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          name: data.name.trim(),
          initials,
          city: data.city.trim() || 'Milano',
          handicap: Number(data.handicap),
          level,
          avatar_color: avatarColor,
          rating: 3.0,
          rating_points: 1200,
          total_matches: 0,
          total_courses: 0,
          wins: 0,
        },
      },
    })

    if (error) {
      if (error.message.includes('already registered')) {
        setServerError('Questa email è già registrata. Prova ad accedere.')
      } else {
        setServerError("Errore durante la registrazione. Riprova.")
      }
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
          Crea il tuo profilo golfista
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Nome completo */}
        <div className="mb-4">
          <label className="block text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>
            Nome completo
          </label>
          <input
            type="text"
            autoComplete="name"
            placeholder="Marco Rossi"
            className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors"
            style={{
              background: 'var(--bg2)',
              border: errors.name ? '1.5px solid var(--red)' : '1px solid var(--border)',
              color: 'var(--text)',
            }}
            {...register('name', {
              required: 'Il nome è obbligatorio',
              minLength: { value: 2, message: 'Minimo 2 caratteri' },
            })}
          />
          {errors.name && (
            <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>{errors.name.message}</p>
          )}
        </div>

        {/* Email */}
        <div className="mb-4">
          <label className="block text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>
            Email
          </label>
          <input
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
            <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>{errors.email.message}</p>
          )}
        </div>

        {/* Handicap + Città */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>
              Handicap
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="54"
              placeholder="18"
              className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors"
              style={{
                background: 'var(--bg2)',
                border: errors.handicap ? '1.5px solid var(--red)' : '1px solid var(--border)',
                color: 'var(--text)',
              }}
              {...register('handicap', {
                required: "L'handicap è obbligatorio",
                min: { value: 0, message: 'Min 0' },
                max: { value: 54, message: 'Max 54' },
              })}
            />
            {errors.handicap && (
              <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>{errors.handicap.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>
              Città
            </label>
            <input
              type="text"
              placeholder="Milano"
              className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors"
              style={{
                background: 'var(--bg2)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
              }}
              {...register('city')}
            />
          </div>
        </div>

        {/* Password */}
        <div className="mb-4">
          <label className="block text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>
            Password
          </label>
          <input
            type="password"
            autoComplete="new-password"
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
            <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>{errors.password.message}</p>
          )}
        </div>

        {/* Conferma password */}
        <div className="mb-6">
          <label className="block text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>
            Conferma password
          </label>
          <input
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-colors"
            style={{
              background: 'var(--bg2)',
              border: errors.confirmPassword ? '1.5px solid var(--red)' : '1px solid var(--border)',
              color: 'var(--text)',
            }}
            {...register('confirmPassword', {
              required: 'Conferma la password',
              validate: (val) => val === password || 'Le password non coincidono',
            })}
          />
          {errors.confirmPassword && (
            <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>{errors.confirmPassword.message}</p>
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
          {loading ? 'Registrazione in corso...' : 'Crea account'}
        </button>
      </form>

      {/* Footer */}
      <p className="text-center text-sm mt-6" style={{ color: 'var(--muted)' }}>
        Hai già un account?{' '}
        <Link href="/login" className="font-semibold" style={{ color: 'var(--green-dark)' }}>
          Accedi
        </Link>
      </p>
    </div>
  )
}
