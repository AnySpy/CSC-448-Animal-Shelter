/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import { createVolunteerApplication } from './services/volunteerApplicationService'
import './VolunteerApplication.css'

function getErrorMessage(error: unknown): string {
	return error instanceof Error ? error.message : 'Unable to submit your volunteer application.'
}

function VolunteerApplication() {
	const { user, userId, loading } = useAuth()
	const [submitting, setSubmitting] = useState(false)
	const [submitted, setSubmitted] = useState(false)
	const [error, setError] = useState('')

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault()
		if (!userId) {
			setError('Sign in to submit a volunteer application.')
			return
		}

		setSubmitting(true)
		setError('')

		try {
			await createVolunteerApplication({
				applicant_id: userId,
				submitted: new Date().toISOString(),
				status: 'submitted',
				decision_date: null,
			})
			setSubmitted(true)
		} catch (submitError) {
			setError(getErrorMessage(submitError))
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<section className="volunteer-application-page" aria-labelledby="volunteer-application-title">
			<div className="volunteer-application-card">
				<p className="eyebrow">JOIN THE HARBOR HOUSE TEAM</p>
				<h1 id="volunteer-application-title">Volunteer with us.</h1>
				{loading ? (
					<p className="volunteer-application-message" role="status">Checking your account...</p>
				) : !userId ? (
					<>
						<p className="volunteer-application-intro">
							Sign in or create an account before submitting your volunteer application.
						</p>
						<div className="volunteer-application-actions">
							<Link className="volunteer-application-submit" to="/login">Sign in</Link>
							<Link className="volunteer-application-secondary" to="/register">Create an account</Link>
						</div>
					</>
				) : submitted ? (
					<>
						<p className="volunteer-application-message" role="status">
							Your volunteer application has been submitted. Our team will be in touch.
						</p>
						<Link className="volunteer-application-secondary" to="/about#volunteer">
							Back to volunteer opportunities
						</Link>
					</>
				) : (
					<>
						<p className="volunteer-application-intro">
							Submit an application using your Harbor House account
							{user?.email ? ` (${user.email})` : ''}. Your application will be marked as submitted,
							and the shelter team will follow up with you.
						</p>
						<form className="volunteer-application-form" onSubmit={(event) => void handleSubmit(event)}>
							{error && <p className="volunteer-application-error" role="alert">{error}</p>}
							<button className="volunteer-application-submit" type="submit" disabled={submitting}>
								{submitting ? 'Submitting...' : 'Submit volunteer application'}
							</button>
						</form>
					</>
				)}
			</div>
		</section>
	)
}

export default VolunteerApplication
