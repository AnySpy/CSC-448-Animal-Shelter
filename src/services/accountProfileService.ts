/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { type User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export interface AccountProfileUpdate {
	first_name: string
	last_name: string
	date_of_birth: string | null
}

/**
 * @summary Creates or restores an account profile from authentication metadata.
 * @param user Authenticated Supabase user.
 * @returns A promise that resolves after the profile is restored.
 */
export async function ensureAccountProfile(user: User): Promise<void> {
	const metadata = user.user_metadata
	const fullName =
		(typeof metadata.full_name === 'string' && metadata.full_name.trim()) ||
		(typeof metadata.name === 'string' && metadata.name.trim()) ||
		''
	const [metadataFirstName = '', ...metadataLastName] = fullName.split(/\s+/)
	const firstName =
		(typeof metadata.given_name === 'string' && metadata.given_name.trim()) ||
		metadataFirstName
	const lastName =
		(typeof metadata.family_name === 'string' && metadata.family_name.trim()) ||
		metadataLastName.join(' ')

	const { error } = await supabase
		.from('account')
		.upsert(
			{
				account_id: user.id,
				first_name: firstName,
				last_name: lastName,
				date_of_birth: null,
			},
			{ onConflict: 'account_id', ignoreDuplicates: true },
		)

	if (error) throw new Error(`Unable to restore account profile: ${error.message}`)
}

/**
 * @summary Updates an account profile record.
 * @param accountId Account identifier.
 * @param updatedData Account profile fields to update.
 * @returns A promise that resolves after the profile is updated.
 */
export async function updateAccountProfile(
	accountId: string,
	updatedData: AccountProfileUpdate,
): Promise<void> {
	const { data, error } = await supabase
		.from('account')
		.update(updatedData)
		.eq('account_id', accountId)
		.select('account_id')
		.maybeSingle()

	if (error) throw new Error(`Account table update failed: ${error.message}`)
	if (!data) {
		throw new Error(
			'No matching account row was updated. Check that account_id matches the signed-in user and that the account table RLS policy allows the update.',
		)
	}
}
