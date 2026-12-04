/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


export interface Account {
    account_id: number,     // ? `uuid`
    first_name: string,     // ? `text`
    last_name: string,      // ? `text`
    date_of_birth: string,  // ? `date`
    phone_number: string,   // ? `text`
    role: string,           // ? `role`
}