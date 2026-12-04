/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { supabase } from '../lib/supabase'

export interface VolunteerApplication {
	applicant_id: string
	submitted: string
	status: string
	decision_date: string | null
}

export interface NewVolunteerApplication {
	applicant_id: string
	submitted: string
	status: string
	decision_date: string | null
}

/**
 * @summary Fetches all volunteer applications.
 * @returns Volunteer applications ordered by submission date.
 */
export async function fetchVolunteerApplications(): Promise<VolunteerApplication[]> {
	const { data, error } = await supabase
		.from('volunteer_application')
		.select('applicant_id,submitted,status,decision_date')
		.order('submitted', { ascending: false })

	if (error) throw new Error(`Unable to load volunteer applications: ${error.message}`)

	return (data ?? []).map((row) => ({
		applicant_id: String(row.applicant_id),
		submitted: String(row.submitted ?? ''),
		status: String(row.status ?? ''),
		decision_date: row.decision_date ? String(row.decision_date).slice(0, 10) : null,
	}))
}

/**
 * @summary Fetches a volunteer application for a specific applicant.
 * @param applicantId Applicant account identifier.
 * @returns The applicant's volunteer application, or null when none exists.
 */
export async function fetchVolunteerApplication(
	applicantId: string,
): Promise<VolunteerApplication | null> {
	const { data, error } = await supabase
		.from('volunteer_application')
		.select('applicant_id,submitted,status,decision_date')
		.eq('applicant_id', applicantId)
		.maybeSingle()

	if (error) throw new Error(`Unable to load your volunteer application: ${error.message}`)
	if (!data) return null

	return {
		applicant_id: String(data.applicant_id),
		submitted: String(data.submitted ?? ''),
		status: String(data.status ?? ''),
		decision_date: data.decision_date ? String(data.decision_date).slice(0, 10) : null,
	}
}

/**
 * @summary Creates a new volunteer application.
 * @param application Volunteer application data to insert.
 * @returns A promise that resolves after the application is created.
 */
export async function createVolunteerApplication(
	application: NewVolunteerApplication,
): Promise<void> {
	const { error } = await supabase.from('volunteer_application').insert(application)

	if (error) throw new Error(`Unable to create volunteer application: ${error.message}`)
}

/**
 * @summary Updates an existing volunteer application.
 * @param applicantId Applicant account identifier.
 * @param application Volunteer application fields to update.
 * @returns A promise that resolves after the application is updated.
 */
export async function updateVolunteerApplication(
	applicantId: string,
	application: Omit<NewVolunteerApplication, 'applicant_id'>,
): Promise<void> {
	const { data, error } = await supabase
		.from('volunteer_application')
		.update(application)
		.eq('applicant_id', applicantId)
		.select('applicant_id')
		.maybeSingle()

	if (error) throw new Error(`Unable to update volunteer application: ${error.message}`)
	if (!data) throw new Error('No matching volunteer application was updated.')
}

/**
 * @summary Deletes all volunteer applications for an applicant.
 * @param applicantId Applicant account identifier.
 * @returns A promise that resolves after the applications are deleted.
 */
export async function deleteVolunteerApplication(applicantId: string): Promise<void> {
	const { error, count } = await supabase
		.from('volunteer_application')
		.delete({ count: 'exact' })
		.eq('applicant_id', applicantId)

	if (error) throw new Error(`Unable to delete volunteer application: ${error.message}`)
	if (!count) throw new Error('No matching volunteer application was deleted.')
}
