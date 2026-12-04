/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { supabase } from '../lib/supabase'

export interface AdopterInfoUpdate {
	prefered_species: string
	prefered_breed: string
	current_address: string
	pet_experience: string
}

/**
 * @summary Creates or updates an adopter information record.
 * @param adopterId Adopter account identifier.
 * @param updatedData Adopter preferences and profile information.
 * @returns A promise that resolves after the adopter information is saved.
 */
export async function saveAdopterInfo(
	adopterId: string,
	updatedData: AdopterInfoUpdate,
): Promise<void> {
	const { error } = await supabase
		.from('adopter_info')
		.upsert(
			{ adopter_id: adopterId, ...updatedData },
			{ onConflict: 'adopter_id' },
		)

	if (error) throw new Error(`Unable to save adopter_info: ${error.message}`)
}
