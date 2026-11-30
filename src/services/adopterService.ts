import { supabase } from '../lib/supabase'

export interface AdopterInfoUpdate {
	first_name: string
	last_name: string
	email: string
	current_address: string
	pet_experience: string
}

export async function updateUserData(
	adopterId: string,
	updatedData: AdopterInfoUpdate,
): Promise<void> {
	const { error } = await supabase
		.from('adopter_info')
		.upsert(
			{ adopter_id: adopterId, ...updatedData },
			{ onConflict: 'adopter_id' },
		)

	if (error) throw error
}
