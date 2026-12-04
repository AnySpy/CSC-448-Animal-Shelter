/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


export interface Account {
	account_id: string // UUID linking this profile to its Supabase Auth user.
	first_name: string // First name stored in the account profile.
	last_name: string // Last name stored in the account profile.
	date_of_birth: string | null // Birth date, if the user has provided one.
	roles: string[] // Role assignments stored separately in the roles table.
}