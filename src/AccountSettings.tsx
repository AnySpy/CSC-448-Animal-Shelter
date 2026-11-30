import { useEffect, useState, type SubmitEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { type User } from '@supabase/supabase-js'
import { useAuth } from './auth/AuthContext'
import { supabase } from './lib/supabase'
import { updateUserData } from './services/adopterService'
import './AccountSettings.css'

function getAccountName(user: User): string {
	const metadata = user.user_metadata as
		| { full_name?: string; name?: string; given_name?: string }
		| undefined

	return metadata?.full_name?.trim() || metadata?.name?.trim() || metadata?.given_name?.trim() || ''
}

function getAvatarUrl(user: User): string | undefined {
	const metadata = user.user_metadata as
		| { avatar_url?: string; picture?: string }
		| undefined

	return metadata?.avatar_url || metadata?.picture
}


function formatJoinedDate(createdAt: string): string {
	const date = new Date(createdAt)
	if (Number.isNaN(date.getTime())) return ''

	return new Intl.DateTimeFormat('en-US', {
		month: 'long',
		year: 'numeric',
	}).format(date)
}

function getProfileDescription(user: User): string {
	const metadata = user.user_metadata as
		| { bio?: string; description?: string }
		| undefined

	return metadata?.bio?.trim() || metadata?.description?.trim() ||
		'Keep your adopter information up to date and follow the animals you care about.'
}

type AdopterInfo = Record<string, unknown>

function getAdopterString(info: AdopterInfo, key: string): string {
	const value = info[key]
	return typeof value === 'string' ? value : ''
}

function AccountSettings() {
	const { user, loading } = useAuth()
	const [name, setName] = useState(user ? getAccountName(user) : '')
	const [email, setEmail] = useState(user?.email ?? '')
	const [currentAddress, setCurrentAddress] = useState('')
	const [petExperience, setPetExperience] = useState('')
	const [notice, setNotice] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [isEditing, setIsEditing] = useState(false)
	const [activeTab, setActiveTab] = useState<'saved' | 'activity'>('saved')
	const [adopterInfo, setAdopterInfo] = useState<AdopterInfo | null>(null)
	const [adopterInfoLoading, setAdopterInfoLoading] = useState(false)
	const [adopterInfoError, setAdopterInfoError] = useState('')

	useEffect(() => {
		if (!user) return
		setName(getAccountName(user))
		setEmail(user.email ?? '')
	}, [user])

	{/** the fetchAdopterInfo funtion is set within this to ensure we are not using old data */}
	useEffect(() => {
		if (loading || !user) return

		const userId = user.id
		const fallbackName = getAccountName(user)
		const fallbackEmail = user.email ?? ''
		let active = true

		async function fetchAdopterInfo() {
			setAdopterInfoLoading(true)
			setAdopterInfoError('')

			try {
				const { data, error } = await supabase
					.from('adopter_info')
					.select('*')
					.eq('adopter_id', userId)
					.maybeSingle()

				if (error) throw error
				if (active) {
					const info = data as AdopterInfo | null
					setAdopterInfo(info)
					if (info) {
						const profileName = [
							getAdopterString(info, 'first_name'),
							getAdopterString(info, 'last_name'),
						].filter(Boolean).join(' ')
						setName(profileName || fallbackName)
						setEmail(getAdopterString(info, 'email') || fallbackEmail)
						setCurrentAddress(getAdopterString(info, 'current_address'))
						setPetExperience(getAdopterString(info, 'pet_experience'))
					}
				}
			} catch (error) {
				if (!active) return
				setAdopterInfo(null)
				setAdopterInfoError(
					error instanceof Error ? error.message : 'Unable to load adopter information.',
				)
			} finally {
				if (active) setAdopterInfoLoading(false)
			}
		}

		void fetchAdopterInfo()

		return () => {
			active = false
		}
	}, [loading, user])

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault()
		if (!user) return

		setSubmitting(true)
		setNotice('')

		const nameParts = name.trim().split(/\s+/)
		const firstName = nameParts.shift() ?? ''
		const lastName = nameParts.join(' ')
		const updatedEmail = email.trim()

		try {
			await updateUserData(user.id, {
				first_name: firstName,
				last_name: lastName,
				email: updatedEmail,
				current_address: currentAddress.trim(),
				pet_experience: petExperience.trim(),
			})
		} catch (error) {
			setNotice(
				error instanceof Error ? error.message : 'Unable to save adopter information.',
			)
			setSubmitting(false)
			return
		}

		setAdopterInfo({
			adopter_id: user.id,
			first_name: firstName,
			last_name: lastName,
			email: updatedEmail,
			current_address: currentAddress.trim(),
			pet_experience: petExperience.trim(),
		})

		const emailChanged = updatedEmail.toLowerCase() !== (user.email ?? '').toLowerCase()

		try {
			const { error } = await supabase.auth.updateUser({
				data: { full_name: name.trim() },
				...(emailChanged ? { email: updatedEmail } : {}),
			})

			if (error) {
				setNotice(`Adopter information was saved, but the sign-in account update failed: ${error.message}`)
				return
			}

			setNotice(
				emailChanged
					? 'Your adopter information was saved. Check your email to confirm the new address.'
					: 'Your adopter information was saved.',
			)
		} catch (error) {
			setNotice(
				`Adopter information was saved, but the sign-in account update failed: ${
					error instanceof Error ? error.message : 'Unknown error.'
				}`,
			)
		} finally {
			setSubmitting(false)
		}
	}

	if (loading) {
		return <section className="account-settings-page"><p>Loading account...</p></section>
	}

	if (!user) {
		return <Navigate to="/login" replace />
	}

	return (
		<section className="account-settings-page" aria-labelledby="account-settings-title">
			<div className="account-settings-content">
				<header className="account-profile-header">
					<div className="account-profile-identity">
						<div className="account-profile-avatar">
							{getAvatarUrl(user) ? (
								<img src={getAvatarUrl(user)} alt="" />
							) : (
								<svg viewBox="0 0 24 24" aria-hidden="true">
									<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
								</svg>
							)}
						</div>
						<div className="account-profile-heading">
							<h1 id="account-settings-title">
								{getAccountName(user) || user.email || 'Harbor House adopter'}
							</h1>
							<p className="account-profile-joined">
								<svg viewBox="0 0 16 16" aria-hidden="true">
									<path d="M4.5 1v2m7-2v2M2 5h12M3 2.5h10a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z" />
								</svg>
								Joined {formatJoinedDate(user.created_at)}
							</p>
						</div>
					</div>
					<button
						className="account-settings-edit"
						type="button"
						aria-expanded={isEditing}
						onClick={() => {
							setIsEditing((editing) => !editing)
							setNotice('')
						}}
					>
						{isEditing ? 'Done' : 'Edit Profile & Settings'}
					</button>
				</header>

				<p className="account-profile-description">{getProfileDescription(user)}</p>

				{isEditing && (
					<div className="account-settings-editor">
						<h2>Profile & account settings</h2>
						<form className="account-settings-form" onSubmit={handleSubmit}>
							<div className="account-settings-field">
								<label htmlFor="account-name">Full name</label>
								<input
									id="account-name"
									name="name"
									autoComplete="name"
									required
									value={name}
									onChange={(event) => setName(event.target.value)}
								/>
							</div>
							<div className="account-settings-field">
								<label htmlFor="account-email">Email address</label>
								<input
									id="account-email"
									name="email"
									type="email"
									autoComplete="email"
									required
									value={email}
									onChange={(event) => setEmail(event.target.value)}
								/>
							</div>
							<div className="account-settings-field">
								<div className="account-settings-field-label">
									<label htmlFor="account-current-address">Current address</label>
									<span id="account-current-address-hint" className="account-settings-label-description">
										Street, city, state, ZIP code
									</span>
								</div>
								<input
									id="account-current-address"
									name="current_address"
									autoComplete="street-address"
									aria-describedby="account-current-address-hint"
									value={currentAddress}
									onChange={(event) => setCurrentAddress(event.target.value)}
								/>
							</div>
							<div className="account-settings-field account-settings-field--wide">
								<label htmlFor="account-pet-experience">Pet experience</label>
								<textarea
									id="account-pet-experience"
									name="pet_experience"
									rows={3}
									value={petExperience}
									onChange={(event) => setPetExperience(event.target.value)}
								/>
							</div>
							<button className="account-settings-submit" type="submit" disabled={submitting}>
								{submitting ? 'Saving...' : 'Save changes'}
							</button>
						</form>
						<p className="account-settings-notice" role="status" aria-live="polite">{notice}</p>
					</div>
				)}

				<div className="account-settings-tabs" role="group" aria-label="Account content">
					<button
						type="button"
						className={activeTab === 'saved' ? 'is-active' : ''}
						aria-pressed={activeTab === 'saved'}
						onClick={() => setActiveTab('saved')}
					>
						Saved animals
					</button>
					<button
						type="button"
						className={activeTab === 'activity' ? 'is-active' : ''}
						aria-pressed={activeTab === 'activity'}
						onClick={() => setActiveTab('activity')}
					>
						Adoption activity
					</button>
				</div>

				<div
					className={`account-settings-adopter-status${adopterInfoError ? ' has-error' : ''}`}
					role={adopterInfoError ? 'alert' : 'status'}
					aria-live="polite"
				>
					<svg viewBox="0 0 16 16" aria-hidden="true">
						<path d="M5 7V5a3 3 0 0 1 6 0v2m-8 0h10v7H3V7Z" />
					</svg>
					<span>
						{adopterInfoError
							? `Unable to load adopter information: ${adopterInfoError}`
							: adopterInfoLoading
								? 'Loading your adopter information...'
								: adopterInfo
									? 'Your adopter information is connected to this account.'
									: 'Your adopter information will appear here when it is available.'}
					</span>
				</div>

				<div className="account-settings-empty-state">
					{activeTab === 'saved' ? (
						<>
							<div className="account-settings-empty-icon" aria-hidden="true">
								<svg viewBox="0 0 24 24">
									<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.75L6 21V4.5Z" />
								</svg>
							</div>
							<h2>No saved animals yet</h2>
							<p>Animals you save will be easy to find here.</p>
							<Link to="/#adopt-title">Browse available animals</Link>
						</>
					) : (
						<>
							<div className="account-settings-empty-icon" aria-hidden="true">
								<svg viewBox="0 0 24 24">
									<path d="M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm3 8h3m-3 4h8" />
								</svg>
							</div>
							<h2>No adoption activity yet</h2>
							<p>Your adoption applications and updates will appear here.</p>
						</>
					)}
				</div>
			</div>
		</section>
	)
}

export default AccountSettings
