import { supabase } from '../lib/supabase'

export type AdoptionApplication = Record<string, unknown>

export async function fetchActiveApplications(
	adopterId: string,
	statusColumn: string,
	activeStatus: string,
): Promise<AdoptionApplication[]> {
	const { data, error } = await supabase
		.from('adoption_applications')
		.select('*')
		.eq('adopter_id', adopterId)
		.eq(statusColumn, activeStatus)

	if (error) throw error

	return (data ?? []) as AdoptionApplication[]
}
