/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


// ? Temporary type until the DB is ready to be hooked up (˵◝ ⩊  ◜˵マ

export interface image {
    animal_id: number;
    image_id: number;
    path: string;
    primary: boolean;
    image_sequence: number;
    alt_text: string;
}

export interface PendingImage {
    file: File;
    alt_text: string;
    primary: boolean;
}

export interface Animal {
    animal_id: number;          // ? `int8`
    Name: string;               // ? `text`
    species: string;            // ? `species`
    breed: string;              // ? `text`
    date_of_birth: string;      // ? `date`
    sex: string;                // ? `sex`
    arrival_date: string;       // ? `date`
    biography: string;          // ? `text`
    care_level: number;         // ? `int2`
    care_needs: string;         // ? `text`
    vaccinated: boolean;        // ? `bool`
    spay_neuter: boolean;       // ? `bool`
    size: string;               // ? `size`
    adoption_status: string;    // ? `adoption_status`
    images: image[]; //array of urls to images. 
    primary_image?: string | null;
}

export interface AnimalCard {
    animal_id: number;
    name: string;
    species: string;
    breed: string;
    sex: string;
    biography: string;
    size: string;
    age: number;
    primary_image: string | null;
    adoption_status: string;
}