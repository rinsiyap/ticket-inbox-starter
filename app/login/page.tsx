
import { loginAction } from './actions'
export const instant = false
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; returnTo?: string }>
}) {
  const params = await searchParams

  let errorMessage = ''

  if (params.error === 'invalid') {
    errorMessage = 'Incorrect email or password.'
  } else if (params.error === 'unavailable') {
    errorMessage = 'Unable to connect. Please try again.'
  }

  return (
    <main className="login-page">
      <div className="card login-card">
        <h1>Ticket Inbox</h1>
        <p className="muted">Sign in to your account</p>

        {errorMessage && (
          <p role="alert" className="error-message">
            {errorMessage}
          </p>
        )}

        <form action={loginAction}>
          <input
            type="hidden"
            name="returnTo"
            value={params.returnTo ?? '/tickets'}
          />

          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit">Log in</button>
        </form>
      </div>
    </main>
  )
}
