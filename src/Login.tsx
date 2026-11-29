import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from './lib/supabase'

function Login() {    
    const [notice, setNotice] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleGoogleSignIn() {
        setSubmitting(true)
        setNotice('')

        const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}`

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo,
            },
        })

        if (error) {
            setSubmitting(false)
            setNotice(error.message)
        }
    }

    return (
        <section className="login-page" aria-labelledby="login-title">
            <div className="login-layout">
                <div className="login-photo">
                    <img
                        src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1400&q=85"
                        alt="Two dogs enjoying time together outdoors"
                    />
                    <div className="login-photo-shade" />
                    <p>Good to have<br />you <em>back.</em></p>
                </div>

                <div className="login-panel">
                    <p className="eyebrow">HARBOR HOUSE</p>
                    <h1 id="login-title">Welcome back</h1>
                    <p className="login-intro">Sign in to continue to your account.</p>

                    <form
                        className="login-form"
                        onSubmit={(event) => {
                            event.preventDefault()
                            setNotice('Account sign-in is not connected yet.')
                        }}
                    >
                        <label htmlFor="login-email">Email address</label>
                        <input id="login-email" name="email" type="email" autoComplete="email" required />
                        <label htmlFor="login-password">Password</label>
                        <input id="login-password" name="password" type="password" autoComplete="current-password" required />
                        <button className="login-submit" type="submit">Sign in</button>
                    </form>

                    <div className="login-divider"><span>or continue with</span></div>
                    <div className="login-providers">
                        <button type="button" onClick={handleGoogleSignIn} disabled={submitting}>Google</button>
                        <button type="button" onClick={() => setNotice('Apple sign-in is not connected yet.')}>Apple</button>
                    </div>

                    <p className="login-register">
                        New to Harbor House?{' '}
                        <Link to="/register">Register</Link>
                    </p>
                    <p className="login-notice" role="status" aria-live="polite">{notice}</p>
                    <Link className="login-back" to="/">← Back to home</Link>
                </div>
            </div>
        </section>
    )
}

export default Login