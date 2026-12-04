/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { useEffect, useState, type SubmitEvent } from 'react'
import {
	createAdoptionApplication,
	deleteManagedAdoptionApplication,
	fetchAllAdoptionApplications,
	updateAdoptionApplication,
	type AdoptionApplication,
} from './services/adoptionApplicationService'
import {
	createVolunteerApplication,
	deleteVolunteerApplication,
	fetchVolunteerApplications,
	updateVolunteerApplication,
	type VolunteerApplication,
} from './services/volunteerApplicationService'
import { supabase } from './lib/supabase'
import SearchAndFilter, { filterItemsBySearch, type SearchFilter } from './SearchAndFilter'
import './StaffApplicationManagement.css'

type ApplicationType = 'adoption' | 'volunteer'

const applicationStatuses = ['submitted', 'in review', 'approved', 'rejected']

interface ManagedAdopterProfile {
	firstName: string
	lastName: string
	dateOfBirth: string
	preferredSpecies: string
	preferredBreed: string
	currentAddress: string
	petExperience: string
}

interface ManagedAdoptionApplications {
	applications: AdoptionApplication[]
	adopterProfiles: Map<string, ManagedAdopterProfile>
	animalNames: Map<number, string>
}

interface ManagedVolunteerApplications {
	applications: VolunteerApplication[]
	applicantNames: Map<string, string>
}

interface ApplicationForm {
	applicantId: string
	animalId: string
	submitted: string
	status: string
	decisionDate: string
}

function getErrorMessage(error: unknown, fallback: string): string {
	return error instanceof Error ? error.message : fallback
}

function getLocalDateTimeValue(value: string): string {
	const date = value ? new Date(value) : new Date()
	const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
	return localDate.toISOString().slice(0, 16)
}

function getIsoDateTime(value: string): string {
	return new Date(value).toISOString()
}

async function fetchManagedAdoptionApplications(): Promise<ManagedAdoptionApplications> {
	const applications = await fetchAllAdoptionApplications()
	const adopterIds = [...new Set(applications.map((application) => application.adopter_id))]
	const animalIds = [...new Set(applications.map((application) => application.animal_id))]

	if (applications.length === 0) {
		return {
			applications,
			adopterProfiles: new Map(),
			animalNames: new Map(),
		}
	}

	const [accountsResult, adopterInfoResult, animalsResult] = await Promise.all([
		supabase
			.from('account')
			.select('account_id,first_name,last_name,date_of_birth')
			.in('account_id', adopterIds),
		supabase
			.from('adopter_info')
			.select('adopter_id,prefered_species,prefered_breed,current_address,pet_experience')
			.in('adopter_id', adopterIds),
		supabase
			.from('animal_details_view')
			.select('animal_id,name')
			.in('animal_id', animalIds),
	])

	if (accountsResult.error) {
		throw new Error(`Unable to load adopter account details: ${accountsResult.error.message}`)
	}
	if (adopterInfoResult.error) {
		throw new Error(`Unable to load adopter information: ${adopterInfoResult.error.message}`)
	}
	if (animalsResult.error) {
		throw new Error(`Unable to load animal names: ${animalsResult.error.message}`)
	}

	const accountsById = new Map(
		(accountsResult.data ?? []).map((account) => [String(account.account_id), account]),
	)
	const adopterInfoById = new Map(
		(adopterInfoResult.data ?? []).map((info) => [String(info.adopter_id), info]),
	)
	const adopterProfiles = new Map<string, ManagedAdopterProfile>()

	for (const adopterId of adopterIds) {
		const account = accountsById.get(adopterId)
		const info = adopterInfoById.get(adopterId)
		adopterProfiles.set(adopterId, {
			firstName: account?.first_name ?? '',
			lastName: account?.last_name ?? '',
			dateOfBirth: account?.date_of_birth ?? '',
			preferredSpecies: info?.prefered_species ?? '',
			preferredBreed: info?.prefered_breed ?? '',
			currentAddress: info?.current_address ?? '',
			petExperience: info?.pet_experience ?? '',
		})
	}

	const animalNames = new Map(
		(animalsResult.data ?? []).map((animal) => [Number(animal.animal_id), animal.name]),
	)

	return { applications, adopterProfiles, animalNames }
}

async function fetchManagedVolunteerApplications(): Promise<ManagedVolunteerApplications> {
	const applications = await fetchVolunteerApplications()
	const applicantIds = [...new Set(applications.map((application) => application.applicant_id))]

	if (applicantIds.length === 0) {
		return { applications, applicantNames: new Map() }
	}

	const { data, error } = await supabase
		.from('account')
		.select('account_id,first_name,last_name')
		.in('account_id', applicantIds)

	if (error) {
		throw new Error(`Unable to load volunteer applicant names: ${error.message}`)
	}

	const applicantNames = new Map(
		(data ?? []).map((account) => [
			String(account.account_id),
			`${account.first_name ?? ''} ${account.last_name ?? ''}`.trim(),
		]),
	)

	return { applications, applicantNames }
}

function formatDateOfBirth(value: string): string {
	if (!value) return 'Not provided'

	const date = new Date(`${value.slice(0, 10)}T00:00:00`)
	return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString()
}

function StaffApplicationManagement({ type }: { type: ApplicationType }) {
	const [adoptionApplications, setAdoptionApplications] = useState<AdoptionApplication[]>([])
	const [adopterProfiles, setAdopterProfiles] = useState<Map<string, ManagedAdopterProfile>>(new Map())
	const [animalNames, setAnimalNames] = useState<Map<number, string>>(new Map())
	const [volunteerApplications, setVolunteerApplications] = useState<VolunteerApplication[]>([])
	const [applicantNames, setApplicantNames] = useState<Map<string, string>>(new Map())
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [actionError, setActionError] = useState('')
	const [applicationSearch, setApplicationSearch] = useState('')
	const [applicationStatusFilter, setApplicationStatusFilter] = useState('')
	const [editingId, setEditingId] = useState<string | null>(null)
	const [isFormOpen, setIsFormOpen] = useState(false)
	const [submitting, setSubmitting] = useState(false)
	const [deletingId, setDeletingId] = useState<string | null>(null)
	const [form, setForm] = useState<ApplicationForm>({
		applicantId: '',
		animalId: '',
		submitted: getLocalDateTimeValue(''),
		status: 'submitted',
		decisionDate: '',
	})

	useEffect(() => {
		let active = true

		async function loadApplications() {
			setLoading(true)
			setError('')
			setActionError('')

			try {
				if (type === 'adoption') {
					const records = await fetchManagedAdoptionApplications()
					if (active) {
						setAdoptionApplications(records.applications)
						setAdopterProfiles(records.adopterProfiles)
						setAnimalNames(records.animalNames)
					}
				} else {
					const records = await fetchManagedVolunteerApplications()
					if (active) {
						setVolunteerApplications(records.applications)
						setApplicantNames(records.applicantNames)
					}
				}
			} catch (loadError) {
				if (active) {
					setError(getErrorMessage(loadError, `Unable to load ${type} applications.`))
				}
			} finally {
				if (active) setLoading(false)
			}
		}

		void loadApplications()

		return () => {
			active = false
		}
	}, [type])

	function startCreate() {
		setEditingId(null)
		setForm({
			applicantId: '',
			animalId: '',
			submitted: getLocalDateTimeValue(''),
			status: 'submitted',
			decisionDate: '',
		})
		setActionError('')
		setIsFormOpen(true)
	}

	function startEdit(application: AdoptionApplication | VolunteerApplication) {
		if ('adopter_id' in application) {
			setEditingId(`${application.adopter_id}:${application.animal_id}`)
			setForm({
				applicantId: application.adopter_id,
				animalId: String(application.animal_id),
				submitted: '',
				status: application.status,
				decisionDate: '',
			})
		} else {
			setEditingId(application.applicant_id)
			setForm({
				applicantId: application.applicant_id,
				animalId: '',
				submitted: getLocalDateTimeValue(application.submitted),
				status: application.status,
				decisionDate: application.decision_date ?? '',
			})
		}
		setActionError('')
		setIsFormOpen(true)
	}

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault()
		setSubmitting(true)
		setActionError('')

		try {
			const applicantId = form.applicantId.trim()
			const status = form.status.trim()
			if (!applicantId) throw new Error('Enter an applicant account ID.')
			if (!status) throw new Error('Enter an application status.')

			if (type === 'adoption') {
				const animalId = Number(form.animalId)
				if (!Number.isInteger(animalId) || animalId <= 0) {
					throw new Error('Enter a valid animal ID.')
				}

				if (editingId) {
					await updateAdoptionApplication(applicantId, animalId, status)
				} else {
					await createAdoptionApplication({
						adopter_id: applicantId,
						animal_id: animalId,
						status,
					})
				}
				const records = await fetchManagedAdoptionApplications()
				setAdoptionApplications(records.applications)
				setAdopterProfiles(records.adopterProfiles)
				setAnimalNames(records.animalNames)
			} else {
				const application = {
					submitted: getIsoDateTime(form.submitted),
					status,
					decision_date: form.decisionDate || null,
				}
				if (editingId) {
					await updateVolunteerApplication(applicantId, application)
				} else {
					await createVolunteerApplication({
						applicant_id: applicantId,
						...application,
					})
				}
				const records = await fetchManagedVolunteerApplications()
				setVolunteerApplications(records.applications)
				setApplicantNames(records.applicantNames)
			}
			setIsFormOpen(false)
			setEditingId(null)
		} catch (submitError) {
			setActionError(getErrorMessage(submitError, `Unable to save ${type} application.`))
		} finally {
			setSubmitting(false)
		}
	}

	async function handleDelete(application: AdoptionApplication | VolunteerApplication) {
		const id = 'adopter_id' in application
			? `${application.adopter_id}:${application.animal_id}`
			: application.applicant_id
		setDeletingId(id)
		setActionError('')

		try {
			if ('adopter_id' in application) {
				await deleteManagedAdoptionApplication(application.adopter_id, application.animal_id)
				const records = await fetchManagedAdoptionApplications()
				setAdoptionApplications(records.applications)
				setAdopterProfiles(records.adopterProfiles)
				setAnimalNames(records.animalNames)
			} else {
				await deleteVolunteerApplication(application.applicant_id)
				const records = await fetchManagedVolunteerApplications()
				setVolunteerApplications(records.applications)
				setApplicantNames(records.applicantNames)
			}
		} catch (deleteError) {
			setActionError(getErrorMessage(deleteError, `Unable to delete ${type} application.`))
		} finally {
			setDeletingId(null)
		}
	}

	const title = type === 'adoption' ? 'Adoption applications' : 'Volunteer applications'
	const records = type === 'adoption' ? adoptionApplications : volunteerApplications
	const applicationStatusOptions = [...new Set(records.map((application) => application.status).filter(Boolean))]
		.sort((left, right) => left.localeCompare(right))
	const applicationFilters: SearchFilter<AdoptionApplication | VolunteerApplication>[] = [
		{
			id: 'status',
			label: 'Filter applications by status',
			allLabel: 'All statuses',
			value: applicationStatusFilter,
			options: applicationStatusOptions,
			getValue: (application) => application.status,
			onChange: setApplicationStatusFilter,
		},
	]
	const filteredRecords = filterItemsBySearch(
		records,
		applicationSearch,
		(application) => {
			if ('adopter_id' in application) {
				const adopter = adopterProfiles.get(application.adopter_id)
				return `${adopter?.firstName ?? ''} ${adopter?.lastName ?? ''} ${
					animalNames.get(application.animal_id) ?? ''
				}`
			}
			return applicantNames.get(application.applicant_id) ?? ''
		},
		applicationFilters,
	)

	return (
		<section className="staff-applications" aria-label={title}>
			<div className="staff-applications-header">
				<h2>{title}</h2>
				<button type="button" onClick={startCreate}>Add application</button>
			</div>
			{loading && <p className="staff-applications-message" role="status">Loading applications...</p>}
			{error && <p className="staff-applications-message has-error" role="alert">{error}</p>}
			{actionError && <p className="staff-applications-message has-error" role="alert">{actionError}</p>}
			{!loading && !error && records.length > 0 && (
				<SearchAndFilter
					searchTerm={applicationSearch}
					searchLabel={type === 'adoption' ? 'Search adopters or animals by name' : 'Search volunteers by name'}
					searchPlaceholder={type === 'adoption' ? 'Search adopter or animal names' : 'Search volunteer names'}
					onSearchChange={setApplicationSearch}
					filters={applicationFilters}
				/>
			)}

			{isFormOpen && (
				<form className="staff-application-form" onSubmit={(event) => void handleSubmit(event)}>
					<h3>{editingId ? 'Edit application' : 'Add application'}</h3>
					<div className="staff-application-form-fields">
						{type === 'volunteer' && editingId ? (
							<label>
								Applicant
								<input readOnly value={applicantNames.get(form.applicantId) || 'Name not provided'} />
							</label>
						) : (
							<label>
								Applicant account ID
								<input
									required
									value={form.applicantId}
									readOnly={Boolean(editingId)}
									onChange={(event) => setForm({ ...form, applicantId: event.target.value })}
								/>
							</label>
						)}
						{type === 'adoption' ? (
							<label>
								Animal ID
								<input
									type="number"
									min="1"
									step="1"
									required
									value={form.animalId}
									readOnly={Boolean(editingId)}
									onChange={(event) => setForm({ ...form, animalId: event.target.value })}
								/>
							</label>
						) : (
							<>
								<label>
									Submitted
									<input
										type="datetime-local"
										required
										value={form.submitted}
										onChange={(event) => setForm({ ...form, submitted: event.target.value })}
									/>
								</label>
								<label>
									Decision date
									<input
										type="date"
										value={form.decisionDate}
										onChange={(event) => setForm({ ...form, decisionDate: event.target.value })}
									/>
								</label>
							</>
						)}
						<label>
							Status
							<select
								required
								value={form.status}
								onChange={(event) => setForm({ ...form, status: event.target.value })}
							>
								{applicationStatuses.map((status) => (
									<option key={status} value={status}>{status}</option>
								))}
							</select>
						</label>
					</div>
					<div className="staff-application-form-actions">
						<button type="submit" disabled={submitting}>
							{submitting ? 'Saving...' : editingId ? 'Save changes' : 'Create application'}
						</button>
						<button type="button" disabled={submitting} onClick={() => setIsFormOpen(false)}>
							Cancel
						</button>
					</div>
				</form>
			)}

			{!loading && !error && records.length === 0 && (
				<p className="staff-applications-message">No {type} applications found.</p>
			)}
			{!loading && !error && records.length > 0 && filteredRecords.length === 0 && (
				<p className="staff-applications-message">No applications match your search and filters.</p>
			)}
			<div className="staff-application-list">
				{filteredRecords.map((application) => {
					const isAdoptionApplication = 'adopter_id' in application
					const id = isAdoptionApplication
						? `${application.adopter_id}:${application.animal_id}`
						: application.applicant_id
					const adopter = isAdoptionApplication
						? adopterProfiles.get(application.adopter_id)
						: undefined
					const adopterName = `${adopter?.firstName ?? ''} ${adopter?.lastName ?? ''}`.trim()

					return (
						<article className="staff-application-row" key={id}>
							<div className="staff-application-main">
								<span className="staff-application-status">
									{application.status || 'Status unavailable'}
								</span>
								{isAdoptionApplication ? (
									<div>
										<h3>{adopterName || 'Name not provided'}</h3>
										<p>Date of birth: {formatDateOfBirth(adopter?.dateOfBirth ?? '')}</p>
										<p>Animal: {animalNames.get(application.animal_id) || 'Name unavailable'}</p>
										<p>Preferred species: {adopter?.preferredSpecies || 'Not provided'}</p>
										<p>Preferred breed: {adopter?.preferredBreed || 'Not provided'}</p>
										<p>Current address: {adopter?.currentAddress || 'Not provided'}</p>
										<p>Pet experience: {adopter?.petExperience || 'Not provided'}</p>
									</div>
								) : (
									<>
										<h3>{applicantNames.get(application.applicant_id) || 'Name not provided'}</h3>
										<p>Submitted {new Date(application.submitted).toLocaleString()}</p>
										<p>Decision date: {application.decision_date ?? 'Pending'}</p>
									</>
								)}
							</div>
							<div className="staff-application-actions">
								<button type="button" onClick={() => startEdit(application)}>Edit</button>
								<button
									type="button"
									disabled={deletingId !== null}
									onClick={() => void handleDelete(application)}
								>
									{deletingId === id ? 'Deleting...' : 'Delete'}
								</button>
							</div>
						</article>
					)
				})}
			</div>
		</section>
	)
}

export default StaffApplicationManagement
