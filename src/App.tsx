
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import './layout.css'
import About from './About'
import Home from './Home'
import Login from './Login'
import Register from './Register'
import Animal from './AnimalDetails'
import AdminDashboard from './AdminDashboard'


function App() {
	return (
		<div className="site-shell">
      {/* This is the nav bar for the application*/}
			<header className="site-header">
				<nav className="main-nav" aria-label="Main navigation">
					<Link className="nav-brand" to="/" aria-label="Harbor House home">
						<img src={`${import.meta.env.BASE_URL}favicon.png" alt=""`} />
						<span>Harbor House</span>
					</Link>
					<div className="nav-links">
						<NavLink className="navItem" to="/" end>Home</NavLink>
						<NavLink className="navItem" to="/about">About</NavLink>
						<NavLink className="navItem button-box" to="/login">
							Login <span aria-hidden="true">↗</span>
						</NavLink>
					</div>
				</nav>
				
			</header>

      {/* This is where the content will be displayed depending on which page you are on */}
			<main>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/about" element={<About />} />
					<Route path="/login" element={<Login />} />
					<Route path="/register" element={<Register />} />
					{ /* This admin dashboard is temporary. Feel free to change/remove as necessary */}
					<Route path="/admin" element={<AdminDashboard />} />
					<Route path="/animals/:id" element={<Animal />} />
				</Routes>
			</main>

      {/* This is the footer that will be shown on each page */}
			<footer className="site-footer">
				<span className="copyright">© 2026 Harbor House Animal Shelter</span>
				<div className="footer-links">
					<Link className="footer-text-link" to="/">Home</Link>
					<Link className="footer-text-link" to="/about">About</Link>
					<a className="footer-text-link" href="mailto:hello@harborhouse.org">Contact</a>
				</div>
			</footer>
		</div>
	)
}

export default App
