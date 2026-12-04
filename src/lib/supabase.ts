/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://zhdnxnlgwpfrtlzqqaqv.supabase.co/"
const supabaseKey = "sb_publishable_Nl-WQpVBjoceCloNdl2VAg_gIAaxbjB"

export const supabase = createClient(supabaseUrl, supabaseKey)