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
import './StaffApplicationManagement.css'

type ApplicationType = 'adoption' | 'volunteer'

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

function StaffApplicationManagement({ type }: { type: ApplicationType }) {
	const [adoptionApplications, setAdoptionApplications] = useState<AdoptionApplication[]>([])
	const [volunteerApplications, setVolunteerApplications] = useState<VolunteerApplication[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [actionError, setActionError] = useState('')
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
					const records = await fetchAllAdoptionApplications()
					if (active) setAdoptionApplications(records)
				} else {
					const records = await fetchVolunteerApplications()
					if (active) setVolunteerApplications(records)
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
				setAdoptionApplications(await fetchAllAdoptionApplications())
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
				setVolunteerApplications(await fetchVolunteerApplications())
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
				setAdoptionApplications(await fetchAllAdoptionApplications())
			} else {
				await deleteVolunteerApplication(application.applicant_id)
				setVolunteerApplications(await fetchVolunteerApplications())
			}
		} catch (deleteError) {
			setActionError(getErrorMessage(deleteError, `Unable to delete ${type} application.`))
		} finally {
			setDeletingId(null)
		}
	}

	const title = type === 'adoption' ? 'Adoption applications' : 'Volunteer applications'
	const records = type === 'adoption' ? adoptionApplications : volunteerApplications

	return (
		<section className="staff-applications" aria-label={title}>
			<div className="staff-applications-header">
				<h2>{title}</h2>
				<button type="button" onClick={startCreate}>Add application</button>
			</div>
			{loading && <p className="staff-applications-message" role="status">Loading applications...</p>}
			{error && <p className="staff-applications-message has-error" role="alert">{error}</p>}
			{actionError && <p className="staff-applications-message has-error" role="alert">{actionError}</p>}

			{isFormOpen && (
				<form className="staff-application-form" onSubmit={(event) => void handleSubmit(event)}>
					<h3>{editingId ? 'Edit application' : 'Add application'}</h3>
					<div className="staff-application-form-fields">
						<label>
							Applicant account ID
							<input
								required
								value={form.applicantId}
								readOnly={Boolean(editingId)}
								onChange={(event) => setForm({ ...form, applicantId: event.target.value })}
							/>
						</label>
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
							<input
								required
								value={form.status}
								onChange={(event) => setForm({ ...form, status: event.target.value })}
							/>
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
			<div className="staff-application-list">
				{records.map((application) => {
					const id = 'adopter_id' in application
						? `${application.adopter_id}:${application.animal_id}`
						: application.applicant_id
					const details = 'adopter_id' in application
						? `Applicant ${application.adopter_id} · Animal #${application.animal_id}`
						: `Applicant ${application.applicant_id} · Submitted ${new Date(application.submitted).toLocaleString()} · Decision ${application.decision_date ?? 'pending'}`

					return (
						<article className="staff-application-row" key={id}>
							<div>
								<strong>{application.status || 'Status unavailable'}</strong>
								<p>{details}</p>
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
