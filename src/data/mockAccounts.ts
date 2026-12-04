/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import type { Account } from "../types/account";

export const mockAccounts: Account[] = [
    {
        account_id: 0,
        first_name: "Ethan",
        last_name: "Brown",
        date_of_birth: "11/21/2026",
        phone_number: "066-984-5050",
        role: "admin",
    },
    {
        account_id: 1,
        first_name: "Dylan",
        last_name: "Lammert",
        date_of_birth: "11/22/2026",
        phone_number: "062-111-5843",
        role: "admin",
    },
    {
        account_id: 2,
        first_name: "Gwyn",
        last_name: "Young",
        date_of_birth: "11/23/2026",
        phone_number: "314-411-2346 ",
        role: "admin",
    },
]