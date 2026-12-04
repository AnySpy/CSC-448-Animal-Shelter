
/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { type User } from '@supabase/supabase-js'
import { useAuth } from './auth/AuthContext'
import './App.css'
import './layout.css'
import About from './About'
import Home from './Home'
import Login from './Login'
import Register from './Register'
import Animal from './AnimalDetails'
import AdminDashboard from './AdminDashboard'
import AccountSettings from './AccountSettings'
import PrivacyPolicy from './PrivacyPolicy'
import VolunteerApplication from './VolunteerApplication'

{/** function to get the display name from the user */}
function getDisplayName(user: User): string {
	const metadata = user.user_metadata as
		| { full_name?:string; name?: string; given_name?: string; }
		| undefined

	const fullName = metadata?.full_name?.trim() || metadata?.name?.trim()
	if (fullName) {
		return fullName;
	}

	if (metadata?.given_name?.trim()) {
		return metadata.given_name.trim();
	}

	return user.email ?? 'Account'
}

function getAvatarUrl(user: User): string | undefined {
	const metadata = user.user_metadata as
		| { avatar_url?: string; picture?: string }
		| undefined

	return metadata?.avatar_url || metadata?.picture
}

function App() {
	const { user, loading, signOut } = useAuth()

	return (
		<div className="site-shell">
      {/* This is the nav bar for the application*/}
			<header className="site-header">
				<nav className="main-nav" aria-label="Main navigation">
					<Link className="nav-brand" to="/" aria-label="Harbor House home">
						<img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" />
						<span>Harbor House</span>
					</Link>
					<div className="nav-links">
						<NavLink className="navItem" to="/" end>Home</NavLink>
						<NavLink className="navItem" to="/about">About</NavLink>
						<Link className="navItem" to="/about#volunteer">Volunteer</Link>
						{!loading && (
							<details className="nav-account-menu">
								<summary
									className="account-menu-trigger"
									aria-label={user ? 'Open account menu' : 'Open login menu'}
								>
									{user && getAvatarUrl(user) ? (
										<img className="account-menu-avatar" src={getAvatarUrl(user)} alt="" />
									) : (
										<svg className="account-menu-icon" viewBox="0 0 24 24" aria-hidden="true">
											<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
										</svg>
									)}
								</summary>
								<div className="nav-account-menu__options">
									{user ? (
										<>
											<div className="account-menu-heading">
												<strong>{getDisplayName(user)}</strong>
												{user.email && <span>{user.email}</span>}
											</div>
											<NavLink
												className="nav-account-menu__link"
												to="/account"
												onClick={(event) => event.currentTarget.closest('details')?.removeAttribute('open')}
											>
												Your Information
											</NavLink>
											<button
												className="nav-account-menu__sign-out"
												type="button"
												onClick={(event) => {
													event.currentTarget.closest('details')?.removeAttribute('open')
													void signOut()
												}}
											>
												Sign out
											</button>
										</>
									) : (
										<NavLink
											className="nav-account-menu__login"
											to="/login"
											onClick={(event) => event.currentTarget.closest('details')?.removeAttribute('open')}
										>
											Login
										</NavLink>
									)}
								</div>
							</details>
						)}
					</div>
				</nav>
				
			</header>

      {/* This is where the content will be displayed depending on which page you are on */}
			<main>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/about" element={<About />} />
					<Route path="/volunteer-application" element={<VolunteerApplication />} />
					<Route path="/login" element={<Login />} />
					<Route path="/register" element={<Register />} />
					<Route path="/account" element={<AccountSettings />} />
					<Route path="/admin" element={<AdminDashboard />} />
					<Route path="/animals/:id" element={<Animal />} />
					<Route path="/privacy" element={<PrivacyPolicy />} />
				</Routes>
			</main>

      {/* This is the footer that will be shown on each page */}
			<footer className="site-footer">
				<span className="copyright">© 2026 Harbor House Animal Shelter</span>
				<div className="footer-links">
					<Link className="footer-text-link" to="/">Home</Link>
					<Link className="footer-text-link" to="/about">About</Link>
					<Link className='footer-text-link' to='/privacy'>Privacy Policy</Link>
					<a className="footer-text-link" href="mailto:hello@harborhouse.org">Contact</a>
				</div>
			</footer>
		</div>
	)
}

export default App
