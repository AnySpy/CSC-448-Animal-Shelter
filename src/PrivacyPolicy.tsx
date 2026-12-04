/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { Link } from 'react-router-dom';

import './PrivacyPolicy.css';

function PrivacyPolicy() {
	const lastUpdated = 'November 29, 2026'

	return (
		<main className="privacy-page" aria-labelledby="privacy-title">
			<section className="privacy-hero">
				<div className="privacy-container">
					<p className="eyebrow">PRIVACY & ACCOUNT DATA</p>
					<h1 id="privacy-title">
						Privacy Policy.
					</h1>
					<p className="privacy-lead">
						Harbor House respects your privacy. This policy explains what information we
						collect when you browse our site, sign in with Google, or reach out about
						adoption or volunteering.
					</p>
					<p className="privacy-meta">Last updated: {lastUpdated}</p>
				</div>
			</section>

			<section className="privacy-body">
				<div className="privacy-container privacy-layout">
					<aside className="privacy-toc" aria-label="Policy sections">
						<p className="section-index">
							01 <span>/</span> OVERVIEW
						</p>
						<nav>
							<ul>
								<li>
									<a href="#information-we-collect">Information we collect</a>
								</li>
								<li>
									<a href="#google-oauth">Google Sign-In & OAuth data</a>
								</li>
								<li>
									<a href="#how-we-use-data">How we use information</a>
								</li>
								<li>
									<a href="#sharing-and-storage">Sharing, retention & security</a>
								</li>
								<li>
									<a href="#your-rights">Your choices & contact</a>
								</li>
							</ul>
						</nav>
					</aside>

					<div className="privacy-sections">
						<article id="information-we-collect" className="privacy-card">
							<p className="eyebrow">SECTION 01</p>
							<h2>Information we collect</h2>
							<p>
								We collect information you provide directly to us, as well as basic
								technical data needed to run the Harbor House web application:
							</p>
							<ul>
								<li>
									<strong>Account & profile details:</strong> When you create an
									account or sign in, we receive basic profile identifiers such as
									your name, email address, and profile photo (if provided by your
									sign-in provider).
								</li>
								<li>
									<strong>Adoption & volunteer inquiries:</strong> If you email us
									or submit forms related to adopting an animal or volunteering, we
									receive the details you include in your message.
								</li>
								<li>
									<strong>Technical & usage data:</strong> Standard browser and
									request data (such as IP address, device/browser type, and error
									logs) may be processed to keep the site reliable and secure.
								</li>
							</ul>
						</article>

						<article id="google-oauth" className="privacy-card">
							<p className="eyebrow">SECTION 02</p>
							<h2>Google Sign-In & OAuth data</h2>
							<p>
								If you choose to sign in with Google, we use Google OAuth to
								authenticate your account:
							</p>
							<ul>
								<li>
									<strong>Requested scopes:</strong> We only request basic sign-in
									scopes needed to identify your account (such as your email
									address and basic profile info—for example,{' '}
									<code>openid</code>, <code>email</code>, and{' '}
									<code>profile</code>).{' '}
								</li>
								<li>
									<strong>How Google data is used:</strong> We use your Google
									account information solely to sign you in, maintain your session,
									and associate your inquiries or saved preferences with your
									Harbor House account.
								</li>
								<li>
									<strong>No ad selling or unrelated profiling:</strong> We do not
									use Google user data for third-party advertising or sell it to
									data brokers.
								</li>
							</ul>
						</article>

						<article id="how-we-use-data" className="privacy-card">
							<p className="eyebrow">SECTION 03</p>
							<h2>How we use information</h2>
							<p>Harbor House uses collected information to:</p>
							<ul>
								<li>Authenticate users and manage accounts on the platform.</li>
								<li>
									Display shelter animal listings and respond to adoption or
									volunteer questions.
								</li>
								<li>
									Monitor performance, fix bugs, and protect against abuse or
									unauthorized access.
								</li>
							</ul>
						</article>

						<article id="sharing-and-storage" className="privacy-card">
							<p className="eyebrow">SECTION 04</p>
							<h2>Sharing, retention & security</h2>
							<p>
								We may rely on trusted infrastructure and service providers (such as
								web hosting, database storage, and authentication services) to
								operate this application on our behalf. We do not sell personal
								information.
							</p>
							<p>
								We retain account information for as long as your account remains
								active or as needed to provide shelter-related services and comply
								with applicable obligations. We apply reasonable technical safeguards,
								though no online system can guarantee complete security.
							</p>
						</article>

						<article id="your-rights" className="privacy-card">
							<p className="eyebrow">SECTION 05</p>
							<h2>Your choices & contact</h2>
							<p>
								You can revoke Harbor House's access to your Google Account at
								any time through your{' '}
								<a
									href="https://myaccount.google.com/permissions"
									target="_blank"
									rel="noopener noreferrer"
								>
									Google Account permissions settings
								</a>
								.
							</p>
							<p>
								To ask questions about this policy or request access to or deletion
								of your account information, contact us at{' '}
								<a href="mailto:hello@harborhouse.org?subject=Privacy%20Policy%20Inquiry">
									hello@harborhouse.org
								</a>
								.
							</p>
							<div className="privacy-actions">
								<Link className="button button-coral" to="/">
									Back to home <span aria-hidden="true">→</span>
								</Link>
								<Link className="text-link" to="/about">
									About Harbor House <span aria-hidden="true">→</span>
								</Link>
							</div>
						</article>
					</div>
				</div>
			</section>
		</main>
	)
}

export default PrivacyPolicy