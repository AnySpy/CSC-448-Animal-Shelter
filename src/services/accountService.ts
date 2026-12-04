/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/

import { supabase } from '../lib/supabase'
import type { Account } from '../types/account'

export const AccountService = {
	// Fetch account profiles and the roles assigned to each profile.
	async getAll(): Promise<Account[]> {
		// Read profile fields from the account table.
		const { data: accounts, error: accountError } = await supabase
			.from('account')
			.select('account_id,first_name,last_name,date_of_birth')
			.order('first_name')

		if (accountError) {
			throw new Error(`Unable to load users: ${accountError.message}`)
		}

		// Read role assignments separately because roles are stored in their own table.
		const { data: roleRows, error: rolesError } = await supabase
			.from('roles')
			.select('account_id,role')

		if (rolesError) {
			throw new Error(`Unable to load user roles: ${rolesError.message}`)
		}

		// Group role names by account ID for display in the User CMS.
		const rolesByAccount = new Map<string, string[]>()
		for (const row of roleRows ?? []) {
			const accountId = String(row.account_id)
			const role = typeof row.role === 'string' ? row.role.trim() : ''
			if (!role) continue

			const roles = rolesByAccount.get(accountId) ?? []
			if (!roles.includes(role)) roles.push(role)
			rolesByAccount.set(accountId, roles)
		}

		// Combine each profile with its role assignments.
		return (accounts ?? []).map((account) => ({
			account_id: String(account.account_id),
			first_name: account.first_name ?? '',
			last_name: account.last_name ?? '',
			date_of_birth: account.date_of_birth,
			roles: rolesByAccount.get(String(account.account_id)) ?? [],
		}))
	},

	// Replace any existing assignments with the single role selected in the edit form.
	async updateRole(accountId: string, selectedRole: string): Promise<void> {
		const role = selectedRole.trim().toLowerCase()
		if (!role) throw new Error('Select a role before saving.')

		// Update the account's existing role row, or insert one if it has no role yet.
		const { error } = await supabase
			.from('roles')
			.upsert(
				{ account_id: accountId, role },
				{ onConflict: 'account_id' },
			)

		if (error) {
			throw new Error(`Unable to update user role: ${error.message}`)
		}
	},

	// Save the editable name and birth-date fields to the account table.
	async updateProfile(
		accountId: string,
		profile: Pick<Account, 'first_name' | 'last_name' | 'date_of_birth'>,
	): Promise<void> {
		const { data, error } = await supabase
			.from('account')
			.update(profile)
			.eq('account_id', accountId)
			.select('account_id')
			.maybeSingle()

		if (error) {
			throw new Error(`Unable to update user profile: ${error.message}`)
		}
		if (!data) {
			throw new Error('No matching account profile was updated.')
		}
	},

}
