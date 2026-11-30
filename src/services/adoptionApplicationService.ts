import { supabase } from '../lib/supabase'

export interface AdoptionApplication {
	adopter_id: string
	animal_id: number
	status: string
}

const deletableStatuses = ['submitted', 'in review']

export async function fetchAdoptionApplications(
	adopterId: string,
): Promise<AdoptionApplication[]> {
	const { data, error } = await supabase
		.from('adoption_application')
		.select('adopter_id,animal_id,status')
		.eq('adopter_id', adopterId)

	if (error) throw new Error(`Unable to load adoption applications: ${error.message}`)

	return (data ?? []).map((row) => ({
		adopter_id: String(row.adopter_id),
		animal_id: Number(row.animal_id),
		status: String(row.status ?? ''),
	}))
}

export async function deleteAdoptionApplication(
	adopterId: string,
	animalId: number,
	status: string,
): Promise<void> {
	if (!canDeleteAdoptionApplication(status)) {
		throw new Error('Only submitted or in-review applications can be deleted.')
	}

	const { error, count } = await supabase
		.from('adoption_application')
		.delete({ count: 'exact' })
		.eq('adopter_id', adopterId)
		.eq('animal_id', animalId)
		.eq('status', status)

	if (error) throw new Error(`Unable to delete adoption application: ${error.message}`)
	if (!count) {
		throw new Error('No submitted or in-review application for this animal was deleted.')
	}
}

export function canDeleteAdoptionApplication(status: string): boolean {
	return deletableStatuses.includes(status.trim().toLowerCase())
}
