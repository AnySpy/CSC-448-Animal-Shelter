/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { mockAccounts } from "../data/mockAccounts";
import type { Account } from "../types/account";

let accountList: Account[] = [...mockAccounts]

export const AccountService = {
    getAll(): Account[] {
        return accountList;
    },

    getById(id: number): Account | undefined {
        return accountList.find(user => user.account_id === id);
    },

    delete(id: number): Account[] {
        accountList = accountList.filter(user => user.account_id !== id);
        return accountList;
    },

    add(newUser: Account): Account[] {
        accountList = [...accountList, newUser];
        return accountList;
    },

    update(updatedUser: Account): Account[] {
        accountList = accountList.map(user =>
            user.account_id === updatedUser.account_id ? updatedUser : user
        );
        return accountList;
    }
};