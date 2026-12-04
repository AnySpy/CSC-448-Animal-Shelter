/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import './AuthPage.css'

function Register() {
	const navigate = useNavigate();

	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [notice, setNotice] = useState('');
	const [submitting, setSubmitting] = useState(false);

	async function handleRegister(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();

		if (password !== confirmPassword) {
			setNotice('Your passwords do not match.');
			return;
		}

		setSubmitting(true);
		setNotice('');

		const emailRedirectTo = `${window.location.origin}${import.meta.env.BASE_URL}`

		const { data, error } = await supabase.auth.signUp({
			email: email.trim(),
			password,
			options: {
				data: {
					full_name: name.trim(),
				},
				emailRedirectTo,
			},
		})

		setSubmitting(false);

		if (error) {
			setNotice(error.message);
			return;
		}

		if (data.session) {
			navigate(`${import.meta.env.BASE_URL}`);
			return;
		}

		setNotice('Account created. Check your email to confirm your account.')
	}

	return (
		<section className="login-page" aria-labelledby="register-title">
			<div className="login-layout">
				<div className="login-photo">
					<img
						src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85"
						alt="A golden retriever enjoying time outdoors"
					/>
					<div className="login-photo-shade" />
					<p>Make room<br />for <em>good things.</em></p>
				</div>

				<div className="register-panel">
					<p className="eyebrow">HARBOR HOUSE</p>
					<h1 id="register-title">Create your account</h1>
					<p className="login-intro">Join our community of animal lovers.</p>

					<form
						className="login-form"
						onSubmit={handleRegister}
					>
						<label htmlFor="register-name">Full name</label>
						<input 
							id="register-name" 
							name="name" 
							type="text" 
							autoComplete="name" 
							required 
							value={name}
							onChange={(event) => setName(event.target.value)}
						/>
						<label htmlFor="register-email">Email address</label>
						<input 
							id="register-email" 
							name="email" 
							type="email" 
							autoComplete="email" 
							required
							value={email}
							onChange={(event) => setEmail(event.target.value)} 
						/>
						<label htmlFor="register-password">Password</label>
						<input
							id="register-password"
							name="password"
							type="password"
							autoComplete="new-password"
							minLength={8}
							required
							value={password}
							onChange={(event) => setPassword(event.target.value)}
						/>
						<label htmlFor="register-confirm-password">Confirm password</label>
						<input
							id="register-confirm-password"
							name="confirmPassword"
							type="password"
							autoComplete="new-password"
							minLength={8}
							required
							value={confirmPassword}
							onChange={(event) => setConfirmPassword(event.target.value)}
						/>
						<button className="login-submit" type="submit" disabled={submitting}>
							{submitting ? 'Creating account...' : 'Create account'}
						</button>
					</form>

					<p className="login-notice" role="status" aria-live="polite">{notice}</p>
					<p className="login-register">
						Already have an account? <Link to="/login">Sign in</Link>
					</p>
					<Link className="login-back" to="/">← Back to home</Link>
				</div>
			</div>
		</section>
	)
}

export default Register