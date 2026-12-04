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

function mapApplication(row: Record<string, unknown>): AdoptionApplication {
	return {
		adopter_id: String(row.adopter_id),
		animal_id: Number(row.animal_id),
		status: String(row.status ?? ''),
	}
}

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

export async function fetchAllAdoptionApplications(): Promise<AdoptionApplication[]> {
	const { data, error } = await supabase
		.from('adoption_application')
		.select('adopter_id,animal_id,status')
		.order('adopter_id')

	if (error) throw new Error(`Unable to load adoption applications: ${error.message}`)

	return (data ?? []).map((row) => mapApplication(row))
}

export async function createAdoptionApplication(
	application: NewAdoptionApplication,
): Promise<void> {
	const { error } = await supabase
		.from('adoption_application')
		.insert({ ...application, submitted: new Date().toISOString() })

	if (error) throw new Error(`Unable to create adoption application: ${error.message}`)
}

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

export async function deleteManagedAdoptionApplication(
	adopterId: string,
	animalId: number,
): Promise<void> {
	await deleteApplication(adopterId, animalId)
}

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

export function canDeleteAdoptionApplication(status: string): boolean {
	return deletableStatuses.includes(status.trim().toLowerCase())
}
