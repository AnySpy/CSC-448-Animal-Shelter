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

export async function createVolunteerApplication(
	application: NewVolunteerApplication,
): Promise<void> {
	const { error } = await supabase.from('volunteer_application').insert(application)

	if (error) throw new Error(`Unable to create volunteer application: ${error.message}`)
}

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

export async function deleteVolunteerApplication(applicantId: string): Promise<void> {
	const { error, count } = await supabase
		.from('volunteer_application')
		.delete({ count: 'exact' })
		.eq('applicant_id', applicantId)

	if (error) throw new Error(`Unable to delete volunteer application: ${error.message}`)
	if (!count) throw new Error('No matching volunteer application was deleted.')
}
