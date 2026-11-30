import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import './AuthPage.css'

function Login() {
    const navigate = useNavigate()
    
    const [notice, setNotice] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    async function handleOAuthSignIn(provider: 'google' | 'apple') {
        setSubmitting(true)
        setNotice('')

        const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}`

        const { error } = await supabase.auth.signInWithOAuth({
            provider,
            options: {
                redirectTo,
            },
        })

        if (error) {
            setSubmitting(false)
            setNotice(error.message)
        }
    }

    async function handleEmailSignIn(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setSubmitting(true);
        setNotice('');

        const { error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
        })

        setSubmitting(false);

        if (error) {
            setNotice(error.message);
            return;
        }
        
        navigate(`${import.meta.env.BASE_URL}`);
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
                        onSubmit={handleEmailSignIn}
                    >
                        <label htmlFor="login-email">Email address</label>
                        <input 
                            id="login-email"
                            name="email" 
                            type="email" 
                            autoComplete="email" 
                            required value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                        <label htmlFor="login-password">Password</label>
                        <input 
                            id="login-password" 
                            name="password" 
                            type="password" 
                            autoComplete="current-password" 
                            required
                            value={password}
                            onChange={(event) => setPassword(event.target.value)} 
                        />
                        <button className="login-submit" type="submit" disabled={submitting}>
                            {submitting ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    <div className="login-divider"><span>or continue with</span></div>
                    <div className="login-providers">
                        <button type="button" onClick={() => void handleOAuthSignIn('google')} disabled={submitting}>Google</button>
                        <button type="button" onClick={() => void handleOAuthSignIn('apple')} disabled={submitting}>Apple</button>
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