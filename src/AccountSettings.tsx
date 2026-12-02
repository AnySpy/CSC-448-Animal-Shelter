import { useEffect, useState, type SubmitEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { type User } from '@supabase/supabase-js'
import { useAuth } from './auth/AuthContext'
import { supabase } from './lib/supabase'
import { updateAccountProfile } from './services/accountProfileService'
import { saveAdopterInfo } from './services/adopterService'
import { AnimalService } from './services/animalService'
import StaffApplicationManagement from './StaffApplicationManagement'
import {
	canDeleteAdoptionApplication,
	deleteAdoptionApplication,
	fetchAdoptionApplications,
	type AdoptionApplication,
} from './services/adoptionApplicationService'
import type { Animal } from './types/animal'
import './AccountSettings.css'

function getAccountName(user: User): string {
	const metadata = user.user_metadata as
		| { full_name?: string; name?: string; given_name?: string }
		| undefined

	return metadata?.full_name?.trim() || metadata?.name?.trim() || metadata?.given_name?.trim() || ''
}

function getNameParts(name: string): { firstName: string; lastName: string } {
	const [firstName = '', ...lastName] = name.trim().split(/\s+/)
	return { firstName, lastName: lastName.join(' ') }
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

type ProfileRow = Record<string, unknown>

interface AdoptionApplicationCard {
	application: AdoptionApplication
	animal: Animal | null
	animalError: string
}

function getProfileString(info: ProfileRow, key: string): string {
	const value = info[key]
	return typeof value === 'string' ? value : ''
}

function getDisplayValue(value: string, isLoading: boolean): string {
	if (isLoading) return 'Loading...'
	return value.trim() || 'Not provided'
}

function getErrorMessage(error: unknown, fallback: string): string {
	if (error instanceof Error) return error.message
	if (
		typeof error === 'object' &&
		error !== null &&
		'message' in error &&
		typeof error.message === 'string'
	) {
		return error.message
	}
	return fallback
}

function AccountSettings() {
	const { user, userId, loading } = useAuth()

	if (loading) {
		return <section className="account-settings-page"><p>Loading account...</p></section>
	}

	if (!user || !userId) {
		return <Navigate to="/login" replace />
	}

	return <AccountSettingsContent key={userId} user={user} userId={userId} />
}

function AccountSettingsContent({ user, userId }: { user: User; userId: string }) {
	const initialName = getNameParts(getAccountName(user))
	const [firstName, setFirstName] = useState(initialName.firstName)
	const [lastName, setLastName] = useState(initialName.lastName)
	const [dateOfBirth, setDateOfBirth] = useState('')
	const [email, setEmail] = useState(user.email ?? '')
	const [currentAddress, setCurrentAddress] = useState('')
	const [petExperience, setPetExperience] = useState('')
	const [preferredSpecies, setPreferredSpecies] = useState('')
	const [preferredBreed, setPreferredBreed] = useState('')
	const [notice, setNotice] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [isEditing, setIsEditing] = useState(false)
	const [activeTab, setActiveTab] = useState<
		'activity' | 'manage-adoption' | 'manage-volunteer'
	>('activity')
	const [canManageApplications, setCanManageApplications] = useState(false)
	const [accountRoleError, setAccountRoleError] = useState('')
	const [adopterInfo, setAdopterInfo] = useState<ProfileRow | null>(null)
	const [adopterInfoLoading, setAdopterInfoLoading] = useState(true)
	const [adopterInfoError, setAdopterInfoError] = useState('')
	const [applications, setApplications] = useState<AdoptionApplicationCard[]>([])
	const [applicationsLoading, setApplicationsLoading] = useState(false)
	const [applicationsError, setApplicationsError] = useState('')
	const [applicationActionError, setApplicationActionError] = useState('')
	const [deletingAnimalId, setDeletingAnimalId] = useState<number | null>(null)

	useEffect(() => {
		const fallbackName = getAccountName(user)
		const fallbackEmail = user.email ?? ''
		let active = true

		async function fetchAdopterInfo() {
			setAdopterInfoLoading(true)
			setAdopterInfoError('')
			setAccountRoleError('')
			setCanManageApplications(false)
			setAdopterInfo(null)
			setDateOfBirth('')
			setCurrentAddress('')
			setPetExperience('')
			setPreferredSpecies('')
			setPreferredBreed('')

			try {
				const { data: roleData, error: roleError } = await supabase
					.from('roles')
					.select('role')
					.eq('account_id', userId)

				if (active) {
					if (roleError) {
						setAccountRoleError(`Unable to load account roles: ${roleError.message}`)
					} else {
						const roles = (roleData ?? []).map((row) =>
							typeof row.role === 'string' ? row.role.trim().toLowerCase() : '',
						)
						setCanManageApplications(roles.some((role) =>
							role === 'staff' || role === 'manager',
						))
					}
				}

				const { data: accountData, error: accountError } = await supabase
					.from('account')
					.select('first_name,last_name,date_of_birth')
					.eq('account_id', userId)
					.maybeSingle()

				if (accountError) throw accountError

				if (active && accountData) {
					const account = accountData as ProfileRow
					setFirstName(getProfileString(account, 'first_name') || getNameParts(fallbackName).firstName)
					setLastName(getProfileString(account, 'last_name') || getNameParts(fallbackName).lastName)
					setDateOfBirth(getProfileString(account, 'date_of_birth').slice(0, 10))
				}

				const { data, error } = await supabase
					.from('adopter_info')
					.select('prefered_species,prefered_breed,current_address,pet_experience')
					.eq('adopter_id', userId)
					.maybeSingle()

				if (error) throw error
				if (active) {
					const info = data as ProfileRow | null
					setAdopterInfo(info)
					if (info) {
						setEmail(fallbackEmail)
						setCurrentAddress(getProfileString(info, 'current_address'))
						setPetExperience(getProfileString(info, 'pet_experience'))
						setPreferredSpecies(getProfileString(info, 'prefered_species'))
						setPreferredBreed(getProfileString(info, 'prefered_breed'))
					}
				}
			} catch (error) {
				if (!active) return
				setAdopterInfo(null)
				setAdopterInfoError(
					error instanceof Error ? error.message : 'Unable to load profile information.',
				)
			} finally {
				if (active) setAdopterInfoLoading(false)
			}
		}

		void fetchAdopterInfo()

		return () => {
			active = false
		}
	}, [user, userId])

	useEffect(() => {
		if (activeTab !== 'activity') return

		let active = true

		async function loadApplications() {
			setApplicationsLoading(true)
			setApplicationsError('')
			setApplicationActionError('')

			try {
				const records = await fetchAdoptionApplications(userId)
				const cards = await Promise.all(records.map(async (application) => {
					try {
						const animal = await AnimalService.getById(application.animal_id)
						return { application, animal, animalError: '' }
					} catch (error) {
						return {
							application,
							animal: null,
							animalError: getErrorMessage(error, 'Unable to load animal details.'),
						}
					}
				}))

				if (active) setApplications(cards)
			} catch (error) {
				if (!active) return
				setApplications([])
				setApplicationsError(getErrorMessage(error, 'Unable to load adoption applications.'))
			} finally {
				if (active) setApplicationsLoading(false)
			}
		}

		void loadApplications()

		return () => {
			active = false
		}
	}, [activeTab, userId])

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault()
		if (!user || !userId) return

		setSubmitting(true)
		setNotice('')

		const updatedFirstName = firstName.trim()
		const updatedLastName = lastName.trim()
		const updatedEmail = email.trim()
		const updatedName = `${updatedFirstName} ${updatedLastName}`.trim()

		try {
			await updateAccountProfile(userId, {
				first_name: updatedFirstName,
				last_name: updatedLastName,
				date_of_birth: dateOfBirth || null,
			})
		} catch (error) {
			setNotice(getErrorMessage(error, 'Unable to save account information.'))
			setSubmitting(false)
			return
		}

		setFirstName(updatedFirstName)
		setLastName(updatedLastName)

		try {
			await saveAdopterInfo(userId, {
				prefered_species: preferredSpecies.trim().toLowerCase(),
				prefered_breed: preferredBreed.trim().toLowerCase(),
				current_address: currentAddress.trim(),
				pet_experience: petExperience.trim(),
			})
		} catch (error) {
			setNotice(
				`Account details were saved, but adopter information could not be saved: ${
					getErrorMessage(error, 'Unknown error.')
				}`,
			)
			setSubmitting(false)
			return
		}

		setAdopterInfo({
			adopter_id: userId,
			prefered_species: preferredSpecies.trim(),
			prefered_breed: preferredBreed.trim(),
			current_address: currentAddress.trim(),
			pet_experience: petExperience.trim(),
		})

		const emailChanged = updatedEmail.toLowerCase() !== (user.email ?? '').toLowerCase()

		try {
			const { error } = await supabase.auth.updateUser({
				data: { full_name: updatedName },
				...(emailChanged ? { email: updatedEmail } : {}),
			})

			if (error) {
				setNotice(`Profile details were saved, but the sign-in account update failed: ${error.message}`)
				return
			}

			setNotice(
				emailChanged
					? 'Your profile was saved. Check your email to confirm the new address.'
					: 'Your profile was saved.',
			)
		} catch (error) {
			setNotice(
				`Profile details were saved, but the sign-in account update failed: ${
					error instanceof Error ? error.message : 'Unknown error.'
				}`,
			)
		} finally {
			setSubmitting(false)
		}
	}

	async function handleDeleteApplication(application: AdoptionApplication) {
		setDeletingAnimalId(application.animal_id)
		setApplicationActionError('')

		try {
			await deleteAdoptionApplication(userId, application.animal_id, application.status)
			setApplications((current) =>
				current.filter(({ application: currentApplication }) =>
					currentApplication.animal_id !== application.animal_id ||
					currentApplication.status !== application.status,
				),
			)
		} catch (error) {
			setApplicationActionError(
				getErrorMessage(error, 'Unable to delete the adoption application.'),
			)
		} finally {
			setDeletingAnimalId(null)
		}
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
								{[firstName, lastName].filter(Boolean).join(' ') ||
									getAccountName(user) ||
									user.email ||
									'Harbor House adopter'}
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

				{!isEditing && (
					<section className="account-profile-details" aria-labelledby="account-profile-details-title">
						<h2 id="account-profile-details-title">Profile information</h2>
						<dl>
							<div>
								<dt>First name</dt>
								<dd>{getDisplayValue(firstName, adopterInfoLoading)}</dd>
							</div>
							<div>
								<dt>Last name</dt>
								<dd>{getDisplayValue(lastName, adopterInfoLoading)}</dd>
							</div>
							<div>
								<dt>Email address</dt>
								<dd>{getDisplayValue(email, adopterInfoLoading)}</dd>
							</div>
							<div>
								<dt>Date of birth</dt>
								<dd>{getDisplayValue(dateOfBirth, adopterInfoLoading)}</dd>
							</div>
							<div>
								<dt>Preferred species</dt>
								<dd>{getDisplayValue(preferredSpecies, adopterInfoLoading)}</dd>
							</div>
							<div>
								<dt>Preferred breed</dt>
								<dd>{getDisplayValue(preferredBreed, adopterInfoLoading)}</dd>
							</div>
							<div className="account-profile-detail--wide">
								<dt>Current address</dt>
								<dd>{getDisplayValue(currentAddress, adopterInfoLoading)}</dd>
							</div>
							<div className="account-profile-detail--wide">
								<dt>Pet experience</dt>
								<dd>{getDisplayValue(petExperience, adopterInfoLoading)}</dd>
							</div>
						</dl>
					</section>
				)}

				{isEditing && (
					<div className="account-settings-editor">
						<h2>Profile & account settings</h2>
						<form className="account-settings-form" onSubmit={handleSubmit}>
							<div className="account-settings-field">
								<label htmlFor="account-first-name">First name</label>
								<input
									id="account-first-name"
									name="first_name"
									autoComplete="given-name"
									required
									value={firstName}
									onChange={(event) => setFirstName(event.target.value)}
								/>
							</div>
							<div className="account-settings-field">
								<label htmlFor="account-last-name">Last name</label>
								<input
									id="account-last-name"
									name="last_name"
									autoComplete="family-name"
									required
									value={lastName}
									onChange={(event) => setLastName(event.target.value)}
								/>
							</div>
							<div className="account-settings-field">
								<label htmlFor="account-date-of-birth">Date of birth</label>
								<input
									id="account-date-of-birth"
									name="date_of_birth"
									type="date"
									value={dateOfBirth}
									onChange={(event) => setDateOfBirth(event.target.value)}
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
								<label htmlFor="account-preferred-species">Preferred species</label>
								<input
									id="account-preferred-species"
									name="prefered_species"
									value={preferredSpecies}
									onChange={(event) => setPreferredSpecies(event.target.value)}
								/>
							</div>
							<div className="account-settings-field">
								<label htmlFor="account-preferred-breed">Preferred breed</label>
								<input
									id="account-preferred-breed"
									name="prefered_breed"
									value={preferredBreed}
									onChange={(event) => setPreferredBreed(event.target.value)}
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
						className={activeTab === 'activity' ? 'is-active' : ''}
						aria-pressed={activeTab === 'activity'}
						onClick={() => setActiveTab('activity')}
					>
						Adoption activity
					</button>
					{canManageApplications && (
						<>
							<button
								type="button"
								className={activeTab === 'manage-adoption' ? 'is-active' : ''}
								aria-pressed={activeTab === 'manage-adoption'}
								onClick={() => setActiveTab('manage-adoption')}
							>
								Manage adoption applications
							</button>
							<button
								type="button"
								className={activeTab === 'manage-volunteer' ? 'is-active' : ''}
								aria-pressed={activeTab === 'manage-volunteer'}
								onClick={() => setActiveTab('manage-volunteer')}
							>
								Manage volunteer applications
							</button>
						</>
					)}
				</div>
				{accountRoleError && (
					<p className="account-applications-message has-error" role="alert">
						{accountRoleError}
					</p>
				)}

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
							? `Unable to load profile information: ${adopterInfoError}`
							: adopterInfoLoading
								? 'Loading your profile information...'
								: adopterInfo
									? 'Your adopter information is connected to this account.'
									: 'Your adopter information will appear here when it is available.'}
					</span>
				</div>

				{activeTab === 'manage-adoption' && canManageApplications ? (
					<StaffApplicationManagement key="adoption" type="adoption" />
				) : activeTab === 'manage-volunteer' && canManageApplications ? (
					<StaffApplicationManagement key="volunteer" type="volunteer" />
				) : (
					<section className="account-applications" aria-label="Adoption applications">
						{applicationsLoading && (
							<p className="account-applications-message" role="status">
								Loading your adoption applications...
							</p>
						)}
						{applicationsError && (
							<p className="account-applications-message has-error" role="alert">
								{applicationsError}
							</p>
						)}
						{applicationActionError && (
							<p className="account-applications-message has-error" role="alert">
								{applicationActionError}
							</p>
						)}
						{!applicationsLoading && !applicationsError && applications.length === 0 && (
							<div className="account-settings-empty-state">
								<div className="account-settings-empty-icon" aria-hidden="true">
									<svg viewBox="0 0 24 24">
										<path d="M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm3 8h3m-3 4h8" />
									</svg>
								</div>
								<h2>No adoption applications yet</h2>
								<p>Your applications and updates will appear here.</p>
							</div>
						)}
						<div className="account-application-list">
							{applications.map(({ application, animal, animalError }, index) => {
								const canDelete = canDeleteAdoptionApplication(application.status)
								const isDeleting = deletingAnimalId === application.animal_id

								return (
									<article
										className="account-application-card"
										key={`${application.animal_id}-${application.status}-${index}`}
									>
										<Link
											className="account-application-card-link"
											to={`/animals/${application.animal_id}`}
										>
											<div className="account-application-card-main">
												<span className="account-application-status">
													{application.status || 'Status unavailable'}
												</span>
												<h2>{animal?.Name ?? `Animal #${application.animal_id}`}</h2>
												{animal ? (
													<p>{[animal.species, animal.breed].filter(Boolean).join(' · ')}</p>
												) : animalError ? (
													<p className="account-application-animal-error">{animalError}</p>
												) : null}
											</div>
											<span className="account-application-view-link">
												View animal <span aria-hidden="true">→</span>
											</span>
										</Link>
										{canDelete && (
											<button
												className="account-application-delete"
												type="button"
												disabled={isDeleting || deletingAnimalId !== null}
												onClick={() => void handleDeleteApplication(application)}
											>
												{isDeleting ? 'Deleting...' : 'Delete application'}
											</button>
										)}
									</article>
								)
							})}
						</div>
					</section>
				)}
			</div>
		</section>
	)
}

export default AccountSettings
