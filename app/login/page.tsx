import { Suspense } from 'react'
import LoginClient from './LoginClient'

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950">
          <div className="text-lg text-slate-200">Loading...</div>
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  )
}
