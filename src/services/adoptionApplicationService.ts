/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { supabase } from '../lib/supabase'

export interface AdoptionApplication {
	adopter_id: string
	animal_id: number
	status: string
}

export interface NewAdoptionApplication {
	adopter_id: string
	animal_id: number
	status: string
}

const deletableStatuses = ['submitted', 'in review']

/**
 * @summary Maps a Supabase adoption application row to the application type.
 * @param row Adoption application data returned by Supabase.
 * @returns A normalized adoption application.
 */
function mapApplication(row: Record<string, unknown>): AdoptionApplication {
	return {
		adopter_id: String(row.adopter_id),
		animal_id: Number(row.animal_id),
		status: String(row.status ?? ''),
	}
}

/**
 * @summary Fetches adoption applications for a specific adopter.
 * @param adopterId Adopter account identifier.
 * @returns The adopter's adoption applications.
 */
export async function fetchAdoptionApplications(
	adopterId: string,
): Promise<AdoptionApplication[]> {
	const { data, error } = await supabase
		.from('adoption_application')
		.select('adopter_id,animal_id,status')
		.eq('adopter_id', adopterId)

	if (error) throw new Error(`Unable to load adoption applications: ${error.message}`)

	return (data ?? []).map((row) => mapApplication(row))
}

/**
 * @summary Fetches every adoption application.
 * @returns All adoption applications, ordered by adopter.
 */
export async function fetchAllAdoptionApplications(): Promise<AdoptionApplication[]> {
	const { data, error } = await supabase
		.from('adoption_application')
		.select('adopter_id,animal_id,status')
		.order('adopter_id')

	if (error) throw new Error(`Unable to load adoption applications: ${error.message}`)

	return (data ?? []).map((row) => mapApplication(row))
}

/**
 * @summary Creates a new adoption application.
 * @param application Adoption application data to insert.
 * @returns A promise that resolves after the application is created.
 */
export async function createAdoptionApplication(
	application: NewAdoptionApplication,
): Promise<void> {
	const { error } = await supabase
		.from('adoption_application')
		.insert({ ...application, submitted: new Date().toISOString() })

	if (error) throw new Error(`Unable to create adoption application: ${error.message}`)
}

/**
 * @summary Updates the status of an adoption application.
 * @param adopterId Adopter account identifier.
 * @param animalId Adopted animal identifier.
 * @param status New application status.
 * @returns A promise that resolves after the application is updated.
 */
export async function updateAdoptionApplication(
	adopterId: string,
	animalId: number,
	status: string,
): Promise<void> {
	const { data, error } = await supabase
		.from('adoption_application')
		.update({ status })
		.eq('adopter_id', adopterId)
		.eq('animal_id', animalId)
		.select('adopter_id')
		.maybeSingle()

	if (error) throw new Error(`Unable to update adoption application: ${error.message}`)
	if (!data) throw new Error('No matching adoption application was updated.')
}

/**
 * @summary Deletes an adopter's eligible adoption application.
 * @param adopterId Adopter account identifier.
 * @param animalId Adopted animal identifier.
 * @param status Current application status.
 * @returns A promise that resolves after the application is deleted.
 */
export async function deleteAdoptionApplication(
	adopterId: string,
	animalId: number,
	status: string,
): Promise<void> {
	if (!canDeleteAdoptionApplication(status)) {
		throw new Error('Only submitted or in-review applications can be deleted.')
	}

	await deleteApplication(adopterId, animalId, status)
}

/**
 * @summary Deletes an adoption application for staff-managed applications.
 * @param adopterId Adopter account identifier.
 * @param animalId Adopted animal identifier.
 * @returns A promise that resolves after the application is deleted.
 */
export async function deleteManagedAdoptionApplication(
	adopterId: string,
	animalId: number,
): Promise<void> {
	await deleteApplication(adopterId, animalId)
}

/**
 * @summary Performs an adoption application deletion with optional status matching.
 * @param adopterId Adopter account identifier.
 * @param animalId Adopted animal identifier.
 * @param status Optional status required for matching.
 * @returns A promise that resolves after the matching application is deleted.
 */
async function deleteApplication(
	adopterId: string,
	animalId: number,
	status?: string,
): Promise<void> {
	let request = supabase
		.from('adoption_application')
		.delete({ count: 'exact' })
		.eq('adopter_id', adopterId)
		.eq('animal_id', animalId)
	if (status !== undefined) request = request.eq('status', status)

	const { error, count } = await request

	if (error) throw new Error(`Unable to delete adoption application: ${error.message}`)
	if (!count) throw new Error('No matching adoption application was deleted.')
}

/**
 * @summary Checks whether an adoption application status allows deletion.
 * @param status Adoption application status.
 * @returns True when the status is submitted or in review.
 */
export function canDeleteAdoptionApplication(status: string): boolean {
	return deletableStatuses.includes(status.trim().toLowerCase())
}
