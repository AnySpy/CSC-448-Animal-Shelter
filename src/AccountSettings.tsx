/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { useEffect, useState, type SubmitEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { type User } from '@supabase/supabase-js'
import { useAuth } from './auth/AuthContext'
import { supabase } from './lib/supabase'
import { updateAccountProfile } from './services/accountProfileService'
import { saveAdopterInfo } from './services/adopterService'
import { AnimalService } from './services/animalService'
import AdminDashboard from './AdminDashboard'
import CalendarEventCMS from './CalendarEventCMS'
import MyCalendarEvents from './MyCalendarEvents'
import StaffApplicationManagement from './StaffApplicationManagement'
import {canDeleteAdoptionApplication, deleteAdoptionApplication, fetchAdoptionApplications, type AdoptionApplication,} from './services/adoptionApplicationService'
import { fetchVolunteerApplication, type VolunteerApplication } from './services/volunteerApplicationService'
import type { Animal } from './types/animal'
import './AccountSettings.css'

/**
 * @summary Gets the account name from the authenticated user's metadata.
 * @param user Authenticated Supabase user.
 * @returns The first available full, display, or given name.
 */
function getAccountName(user: User): string {
	const metadata = user.user_metadata as
		| { full_name?: string; name?: string; given_name?: string }
		| undefined

	return metadata?.full_name?.trim() || metadata?.name?.trim() || metadata?.given_name?.trim() || ''
}

/**
 * @summary Splits a full name into first and last name values.
 * @param name Full name to split.
 * @returns The separated first and last name parts.
 */
function getNameParts(name: string): { firstName: string; lastName: string } {
	// get rid of any white space
	const trimmedName = name.trim()
	// split the names from the middle of the string
    const words = trimmedName.split(/\s+/)

    const firstName = words[0] ?? ''
	// slice from '1' to the end of the string array
    const lastNameWords = words.slice(1)
    const lastName = lastNameWords.join(' ')

    return { firstName, lastName }
}
/**
 * @summary Gets the user's avatar URL from their authentication metadata.
 * @param user Authenticated Supabase user.
 * @returns The avatar or picture URL when available.
 */
function getAvatarUrl(user: User): string | undefined {
	const metadata = user.user_metadata as
		| { avatar_url?: string; picture?: string }
		| undefined

	return metadata?.avatar_url || metadata?.picture
	{/** NOTE: need to implement making a image of the first letters from the first last name */}
}

/**
 * @summary Formats the account creation date as a month and year.
 * @param createdAt Account creation timestamp.
 * @returns The formatted joined date, or an empty string for invalid dates.
 */
function formatJoinedDate(createdAt: string): string {
	const date = new Date(createdAt)
	if (Number.isNaN(date.getTime())) return ''

	return new Intl.DateTimeFormat('en-US', {
		month: 'long',
		year: 'numeric',
	}).format(date)
}

/**
 * @summary Gets the profile description from user metadata.
 * @param user Authenticated Supabase user.
 * @returns The user's profile description or a default description.
 */
function getProfileDescription(user: User): string {
	const metadata = user.user_metadata as
		| { bio?: string; description?: string }
		| undefined

	return metadata?.bio?.trim() || metadata?.description?.trim() ||
		'Keep your adopter information up to date.'
}
// type for the profile info 
// record is just the TS dictionary {key: value} pairs the unknown value just means that the value could be anything
// ! this is being used to grab account data from supabase then searching through the profile row
/**
 * @summary this is basically just the TS dictionary {key:value} pairs 
 * @hint _more hints at definition_
 */
type ProfileRow = Record<string, unknown>

interface AdoptionApplicationCard {
	application: AdoptionApplication
	animal: Animal | null
	animalError: string
}

// Holds each favorite ID with its loaded animal details or item-level error.
interface FavoriteAnimalCard {
	animalId: number
	animal: Animal | null
	error: string
}

/**
 * @summary Gets a string value from a profile row.
 * @param info Profile row loaded from Supabase.
 * @param key Profile field name.
 * @returns The string value or an empty string.
 */
function getProfileString(info: ProfileRow, key: string): string {
	const value = info[key]
	return typeof value === 'string' ? value : ''
}

/**
 * @summary Returns a loading placeholder or a user-facing fallback value.
 * @param value Profile value to display.
 * @param isLoading Whether the profile data is still loading.
 * @returns The loading text, provided value, or a not-provided message.
 */
function getDisplayValue(value: string, isLoading: boolean): string {
	if (isLoading) return 'Loading...'
	return value.trim() || 'Not provided'
}

/**
 * @summary Formats an application timestamp for display.
 * @param value Timestamp string.
 * @returns The localized date and time, or a not-available message.
 */
function formatApplicationDateTime(value: string): string {
	const date = new Date(value)
	return Number.isNaN(date.getTime()) ? 'Not available' : date.toLocaleString()
}

/**
 * @summary Formats an application decision date or pending status.
 * @param value Decision date string.
 * @returns The localized date, pending status, or original value.
 */
function formatApplicationDate(value: string | null): string {
	if (!value) return 'Pending'

	const date = new Date(`${value.slice(0, 10)}T00:00:00`)
	return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString()
}

/**
 * @summary Extracts a readable error message.
 * @param error Unknown error value.
 * @param fallback Message to use when no error message is available.
 * @returns A displayable error message.
 */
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

/**
 * @summary Resolves authentication state and renders account settings for a logged-in user.
 * @returns The account settings page or a redirect to the login page.
 */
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

/**
 * @summary Renders and manages the account settings and application content.
 * @param user Authenticated Supabase user.
 * @param userId Account identifier.
 * @returns The account settings page markup.
 */
function AccountSettingsContent({ user, userId }: { user: User; userId: string }) {
	// user data use states
	const initialName = getNameParts(getAccountName(user))
	const [firstName, setFirstName] = useState(initialName.firstName)
	const [lastName, setLastName] = useState(initialName.lastName)
	const [dateOfBirth, setDateOfBirth] = useState('')
	const [email, setEmail] = useState(user.email ?? '')
	const [currentAddress, setCurrentAddress] = useState('')
	const [petExperience, setPetExperience] = useState('')
	const [preferredSpecies, setPreferredSpecies] = useState('')
	const [preferredBreed, setPreferredBreed] = useState('')

	// use states for editing the user data
	const [notice, setNotice] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const [isEditing, setIsEditing] = useState(false)
	// these are the tabs available to edit within the user profile
	// ! user will be able to see the separate tabs on the dev console. Since this is just a class project we don't need to worry about that much security to hide this
	const [activeTab, setActiveTab] = useState<
		'activity' | 'favorites' | 'my-events' | 'manage-adoption' | 'manage-volunteer' | 'volunteer-status' | 'animal-cms' | 'user-cms' | 'calendar-cms'
	>('activity')

	// use states to manage if the user can see higher role tabs
	// ! user could potentially change this is the dev console and gain access to the tab
	const [canManageApplications, setCanManageApplications] = useState(false)
	const [canManageCms, setCanManageCms] = useState(false)
	const [canManageCalendar, setCanManageCalendar] = useState(false)
	const [canViewVolunteerStatus, setCanViewVolunteerStatus] = useState(false)
	const [accountRoleError, setAccountRoleError] = useState('')

	// use state for the my active adoption tab
	const [adopterInfo, setAdopterInfo] = useState<ProfileRow | null>(null)
	const [adopterInfoLoading, setAdopterInfoLoading] = useState(true)
	const [adopterInfoError, setAdopterInfoError] = useState('')

	// use states for the adoption application tab
	const [applications, setApplications] = useState<AdoptionApplicationCard[]>([])
	const [applicationsLoading, setApplicationsLoading] = useState(false)
	const [applicationsError, setApplicationsError] = useState('')
	const [applicationActionError, setApplicationActionError] = useState('')
	const [deletingAnimalId, setDeletingAnimalId] = useState<number | null>(null)
	// Stores the animals favorited by this account and the tab's loading state.
	const [favoriteAnimals, setFavoriteAnimals] = useState<FavoriteAnimalCard[]>([])
	const [favoriteAnimalsLoading, setFavoriteAnimalsLoading] = useState(false)
	const [favoriteAnimalsError, setFavoriteAnimalsError] = useState('')
	const [volunteerApplication, setVolunteerApplication] = useState<VolunteerApplication | null>(null)
	const [volunteerApplicationLoading, setVolunteerApplicationLoading] = useState(false)
	const [volunteerApplicationError, setVolunteerApplicationError] = useState('')

	// run when first rendered then after each time user or userId changes 
	useEffect(() => {
		const fallbackName = getAccountName(user)
		const fallbackEmail = user.email ?? ''
		let active = true

		/**
		 * @summary Loads the user's account, role, and adopter information.
		 */
		async function fetchAdopterInfo() {
			// reset data 
			// ! don't show old data that is in use state
			setAdopterInfoLoading(true)
			setAdopterInfoError('')
			setAccountRoleError('')
			setCanManageApplications(false)
			setCanManageCms(false)
			setCanManageCalendar(false)
			setCanViewVolunteerStatus(false)
			setAdopterInfo(null)
			setDateOfBirth('')
			setCurrentAddress('')
			setPetExperience('')
			setPreferredSpecies('')
			setPreferredBreed('')
			
			// try to grab the role of the user to change what data they can view
			try {
				const { data: roleData, error: roleError } = await supabase
					.from('roles')
					.select('role')
					.eq('account_id', userId)

				if (active) {
					if (roleError) {
						setAccountRoleError(`Unable to load account roles: ${roleError.message}`)
					} else {
						// convert the role data into a searchable row then check if the user role is either staff or manager
						const roles = (roleData ?? []).map((row) =>
							typeof row.role === 'string' ? row.role.trim().toLowerCase() : '',
						)
						setCanManageApplications(roles.some((role) =>
							role === 'staff' || role === 'manager',
						))
						setCanManageCms(roles.includes('manager'))
						setCanManageCalendar(roles.some((role) =>
							role === 'staff' || role === 'manager',
						))
						setCanViewVolunteerStatus(roles.includes('adopter'))
					}
				}

				// grab account data from db
				const { data: accountData, error: accountError } = await supabase
					.from('account')
					.select('first_name,last_name,date_of_birth')
					.eq('account_id', userId)
					.maybeSingle()

				if (accountError) throw accountError

				// if the page is loading and there is data from the accountData then
				if (active && accountData) {
					// set up the profile row record line: 61
					{/** 
						Profile Row: {
						first_name: value, 
						last_name: value, 
						date_of_birth: value } 
					*/}
					const account = accountData as ProfileRow

					// if can't find the name fallback to user name within the user useAuth state
					setFirstName(getProfileString(account, 'first_name') || getNameParts(fallbackName).firstName)
					setLastName(getProfileString(account, 'last_name') || getNameParts(fallbackName).lastName)
					setDateOfBirth(getProfileString(account, 'date_of_birth').slice(0, 10))
				}

				// grab adopter info from the db
				const { data, error } = await supabase
					.from('adopter_info')
					.select('prefered_species,prefered_breed,current_address,pet_experience')
					.eq('adopter_id', userId)
					.maybeSingle()

				if (error) throw error
				if (active) {
					// set up as a profile row
					const info = data as ProfileRow | null
					setAdopterInfo(info)
					// if there is any info in info then try to set the below variables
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
				// adopter info finished loading
				if (active) setAdopterInfoLoading(false)
			}
		}

		// this is needed because an async function is in a useEffect
		void fetchAdopterInfo()

		// update the active bool to false
		return () => {
			active = false
		}
		// dependency list for this function vvv update each time these are changed
	}, [user, userId])

	useEffect(() => {
		if (activeTab !== 'activity') return
		
		let active = true

		/**
		 * @summary Loads the user's adoption applications and animal details.
		 */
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

		// need this because async function is in useEffect
		void loadApplications()

		// as function ends turn off active
		return () => {
			active = false
		}
		// run this fucntion each time activeTab or userId is changed
	}, [activeTab, userId])

	// Load saved animals only while the Favorites tab is selected.
	useEffect(() => {
		if (activeTab !== 'favorites') return

		let active = true
		// Clear stale results before loading the current account's favorites.
		setFavoriteAnimalsLoading(true)
		setFavoriteAnimalsError('')
		setFavoriteAnimals([])

		/**
		 * @summary Loads favorited animal IDs and their animal details for this account.
		 */
		async function loadFavoriteAnimals() {
			try {
				// Look up the animal IDs saved for the signed-in account.
				const { data, error } = await supabase
					.from('favorites')
					.select('animal_id')
					.eq('account_id', userId)

				if (error) throw error

				// Reject malformed IDs rather than requesting an invalid animal.
				const animalIds = (data ?? []).map((row: { animal_id: unknown }) => {
					const rawId = row.animal_id
					const id = typeof rawId === 'number'
						? rawId
						: typeof rawId === 'string' && rawId.trim()
							? Number(rawId)
							: Number.NaN
					if (!Number.isSafeInteger(id)) {
						throw new Error('Favorites include an invalid animal identifier.')
					}
					return id
				})

				// Fetch each animal independently so one missing record does not hide others.
				const cards = await Promise.all(animalIds.map(async (animalId) => {
					try {
						const animal = await AnimalService.getById(animalId)
						return {
							animalId,
							animal,
							error: animal ? '' : 'This favorited animal is no longer available.',
						}
					} catch (error) {
						return {
							animalId,
							animal: null,
							error: getErrorMessage(error, 'Unable to load animal details.'),
						}
					}
				}))

				if (active) setFavoriteAnimals(cards)
			} catch (error) {
				if (!active) return
				setFavoriteAnimals([])
				setFavoriteAnimalsError(getErrorMessage(error, 'Unable to load your favorite animals.'))
			} finally {
				if (active) setFavoriteAnimalsLoading(false)
			}
		}

		void loadFavoriteAnimals()

		return () => {
			active = false
		}
	}, [activeTab, userId])

	useEffect(() => {
		// if not on volunteer-status tab or user doesn't have permission to view vonlunteer status 
		if (activeTab !== 'volunteer-status' || !canViewVolunteerStatus) return

		// set this to the active tab
		let active = true
		// load the volunteer application information
		setVolunteerApplicationLoading(true)
		setVolunteerApplicationError('')
		setVolunteerApplication(null)

		/**
		 * @summary Loads the user's volunteer application while the volunteer status tab is active.
		 */
		async function loadVolunteerApplication() {
			try {
				// grab the volunteer data from the db
				const application = await fetchVolunteerApplication(userId)
				// if the function is active update the volunteer application card
				if (active) setVolunteerApplication(application)
			} catch (error) {
				if (active) {
					setVolunteerApplicationError(
						getErrorMessage(error, 'Unable to load your volunteer application.'),
					)
				}
			} finally {
				if (active) setVolunteerApplicationLoading(false)
			}
		}
		// need this for async functions in a useEffect
		void loadVolunteerApplication()
		// at the end of the useEffect update the active var to false
		return () => {
			active = false
		}
	}, [activeTab, canViewVolunteerStatus, userId])

	/**
	 * @summary Saves profile, adopter, and authentication account updates.
	 * @param event Submitted account settings form event.
	 */
	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		// stop defualt action for forms
		event.preventDefault()
		// if no user is logged in do nothing with the form data
		if (!user || !userId) return
		// update the useState to show that the form submission is running
		setSubmitting(true)
		setNotice('')
		//local vars to handle account info
		const updatedFirstName = firstName.trim()
		const updatedLastName = lastName.trim()
		const updatedEmail = email.trim()
		const updatedName = `${updatedFirstName} ${updatedLastName}`.trim()

		// try to update account data if an error occurs then set the notice to the error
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

		// try to save the adopter info to the supabase db
		try {
			await saveAdopterInfo(userId, {
				prefered_species: preferredSpecies.trim(),
				prefered_breed: preferredBreed.trim(),
				current_address: currentAddress.trim(),
				pet_experience: petExperience.trim(),
			})
		} catch (error) {
			// this knows that the account details were saved becuase if it wasn't the function would've returned already
			setNotice(`Account details were saved, but adopter information could not be saved: ${getErrorMessage(error, 'Unknown error.')}`,)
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

		// update user info with name and email changes
		try {
			// ... gets rid of the braces and makes it act like an argument
			const { error } = await supabase.auth.updateUser({
				data: { full_name: updatedName },
				...(emailChanged ? { email: updatedEmail } : {}),
			})

			if (error) {
				setNotice(`Profile details were saved, but the sign-in account update failed: ${error.message}`)
				return
			}

			setNotice(emailChanged ? 'Your profile was saved. Check your email to confirm the new address.' : 'Your profile was saved.',)
		} catch (error) {
			setNotice(`Profile details were saved, but the sign-in account update failed: ${
					error instanceof Error ? error.message : 'Unknown error.'
				}`,
			)
		} finally {
			setSubmitting(false)
		}
	}

	/**
	 * @summary Deletes an adoption application from Supabase.
	 * @param application Adoption application to remove.
	 */
	async function handleDeleteApplication(application: AdoptionApplication) {
		setDeletingAnimalId(application.animal_id)
		setApplicationActionError('')

		// delete the adoption application from the supabase 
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

	// this is the beginning of the HTML
	return (
		<section className="account-settings-page" aria-labelledby="account-settings-title">
			<div className="account-settings-content">
				<header className="account-profile-header">
					<div className="account-profile-identity">
						<div className="account-profile-avatar">
							{/** get the users avatar */}
							{getAvatarUrl(user) ? (
								<img src={getAvatarUrl(user)} alt="" />
							) : (
								<svg viewBox="0 0 24 24" aria-hidden="true">
									<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
								</svg>
							)}
						</div>
						{/** section for user data */}
						<div className="account-profile-heading">
							<h1 id="account-settings-title">
								{/** users name */}
								{/** if either first or last name is empty the user name will be which ever contains a value */}
								{[firstName, lastName].filter(Boolean).join(' ') ||
									getAccountName(user) ||
									user.email ||
									'Harbor House adopter'}
							</h1>
							<p className="account-profile-joined">
								<svg viewBox="0 0 16 16" aria-hidden="true">
									{/** this is the calendar svg */}
									<path d="M4.5 1v2m7-2v2M2 5h12M3 2.5h10a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z" />
								</svg>
								Joined {formatJoinedDate(user.created_at)}
							</p>
						</div>
					</div>
					{/** edit button for profile info */}
					<button
						className="account-settings-edit"
						type="button"
						aria-expanded={isEditing}
						onClick={() => {
							setIsEditing((editing) => !editing)
							setNotice('')
						}}
					>
						{isEditing ? 'Done' : 'Edit Profile'}
					</button>
				</header>

				<p className="account-profile-description">{getProfileDescription(user)}</p>

				{/** if not editing then show the info as divs */}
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
				{/** if the user is editing their info show the input for each field */}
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
								{/** if the user is submitting the form show Saving... update */}
								{submitting ? 'Saving...' : 'Save changes'}
							</button>
						</form>
						<p className="account-settings-notice" role="status" aria-live="polite">{notice}</p>
					</div>
				)}

				{/** this is the tab section of the user profile */}
				<div className="account-settings-tabs" role="group" aria-label="Account content">
					<button
						type="button"
						className={activeTab === 'activity' ? 'is-active' : ''}
						aria-pressed={activeTab === 'activity'}
						onClick={() => setActiveTab('activity')}
					>
						Adoption activity
					</button>
					{/* Opens the current account's saved-animal list. */}
					<button
						type="button"
						className={activeTab === 'favorites' ? 'is-active' : ''}
						aria-pressed={activeTab === 'favorites'}
						onClick={() => setActiveTab('favorites')}
					>
						Favorites
					</button>
					<button
						type="button"
						className={activeTab === 'my-events' ? 'is-active' : ''}
						aria-pressed={activeTab === 'my-events'}
						onClick={() => setActiveTab('my-events')}
					>
						My events
					</button>
					{/** if the user is able show the button to switch tabs to the manage adoption tab */}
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
					{/** if the user is able, show the button to switch tabs to the volunteerstatus tab */}
					{canViewVolunteerStatus && (
						<button
							type="button"
							className={activeTab === 'volunteer-status' ? 'is-active' : ''}
							aria-pressed={activeTab === 'volunteer-status'}
							onClick={() => setActiveTab('volunteer-status')}
						>
							Volunteer application
						</button>
					)}
					{canManageCms && (
						<>
							<button
								type="button"
								className={activeTab === 'animal-cms' ? 'is-active' : ''}
								aria-pressed={activeTab === 'animal-cms'}
								onClick={() => setActiveTab('animal-cms')}
							>
								Animal CMS
							</button>
							<button
								type="button"
								className={activeTab === 'user-cms' ? 'is-active' : ''}
								aria-pressed={activeTab === 'user-cms'}
								onClick={() => setActiveTab('user-cms')}
							>
								User CMS
							</button>
						</>
					)}
					{canManageCalendar && (
						<button
							type="button"
							className={activeTab === 'calendar-cms' ? 'is-active' : ''}
							aria-pressed={activeTab === 'calendar-cms'}
							onClick={() => setActiveTab('calendar-cms')}
						>
							Calendar CMS
						</button>
					)}
				</div>
				{accountRoleError && (
					<p className="account-applications-message has-error" role="alert">
						{accountRoleError}
					</p>
				)}

				{activeTab !== 'animal-cms' && activeTab !== 'user-cms' && activeTab !== 'calendar-cms' && activeTab !== 'my-events' && (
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
				)}

				{activeTab === 'my-events' ? (
					<MyCalendarEvents accountId={userId} />
				) : activeTab === 'animal-cms' && canManageCms ? (
					<AdminDashboard section="animals" />
				) : activeTab === 'user-cms' && canManageCms ? (
					<AdminDashboard section="users" />
				) : activeTab === 'calendar-cms' && canManageCalendar ? (
					<CalendarEventCMS />
				) : activeTab === 'manage-adoption' && canManageApplications ? (
					<StaffApplicationManagement key="adoption" type="adoption" />
				) : activeTab === 'manage-volunteer' && canManageApplications ? (
					<StaffApplicationManagement key="volunteer" type="volunteer" />
				) : activeTab === 'volunteer-status' && canViewVolunteerStatus ? (
					<section className="account-applications" aria-label="Volunteer application status">
						{volunteerApplicationLoading && (
							<p className="account-applications-message" role="status">
								Loading your volunteer application...
							</p>
						)}
						{volunteerApplicationError && (
							<p className="account-applications-message has-error" role="alert">
								{volunteerApplicationError}
							</p>
						)}
						{!volunteerApplicationLoading && !volunteerApplicationError && !volunteerApplication && (
							<div className="account-settings-empty-state">
								<h2>No volunteer application yet</h2>
								<p>Your volunteer application status will appear here after you apply.</p>
								<Link to="/volunteer-application">Apply to volunteer</Link>
							</div>
						)}
						{volunteerApplication && (
							<article className="account-application-card">
								<div className="account-application-card-main">
									<span className="account-application-status">
										{volunteerApplication.status || 'Status unavailable'}
									</span>
									<h2>Volunteer application</h2>
									<p>
										Submitted {formatApplicationDateTime(volunteerApplication.submitted)}
									</p>
									<p>
										Decision date: {formatApplicationDate(volunteerApplication.decision_date)}
									</p>
								</div>
							</article>
						)}
					</section>
				) : activeTab === 'favorites' ? (
					<section className="account-applications" aria-label="Favorite animals">
						{/* Shows loading, error, empty, and saved-animal states for Favorites. */}
						{favoriteAnimalsLoading && (
							<p className="account-applications-message" role="status">
								Loading your favorite animals...
							</p>
						)}
						{favoriteAnimalsError && (
							<p className="account-applications-message has-error" role="alert">
								{favoriteAnimalsError}
							</p>
						)}
						{!favoriteAnimalsLoading && !favoriteAnimalsError && favoriteAnimals.length === 0 && (
							<div className="account-settings-empty-state">
								<h2>No favorite animals yet</h2>
								<p>Animals you favorite will appear here.</p>
								<Link to="/">Browse animals</Link>
							</div>
						)}
						<div className="account-application-list">
							{favoriteAnimals.map(({ animalId, animal, error }) => {
								const imagePath = animal?.images?.find((item) => item.primary)?.path
									?? animal?.images?.[0]?.path
									?? animal?.primary_image

								return (
									<article className="account-application-card" key={animalId}>
										{animal ? (
											<Link
												className="account-application-card-link account-favorite-card-link"
												to={`/animals/${animal.animal_id}`}
											>
												{imagePath && (
													<img
														className="account-favorite-image"
														src={imagePath}
														alt={`${animal.Name}${animal.breed ? `, ${animal.breed}` : ''}`}
													/>
												)}
												<div className="account-application-card-main">
													<span className="account-application-status">
														{animal.adoption_status || 'Status unavailable'}
													</span>
													<h2>{animal.Name}</h2>
													<p>{[animal.species, animal.breed].filter(Boolean).join(' · ')}</p>
												</div>
												<span className="account-application-view-link">
													View animal <span aria-hidden="true">→</span>
												</span>
											</Link>
										) : (
											<div className="account-application-card-main">
												<h2>Favorite animal unavailable</h2>
												<p className="account-application-animal-error">{error}</p>
											</div>
										)}
									</article>
								)
							})}
						</div>
					</section>
				) : activeTab === 'activity' ? (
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
												<h2>{animal?.Name || 'Animal name unavailable'}</h2>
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
				) : null}
			</div>
		</section>
	)
}

export default AccountSettings
