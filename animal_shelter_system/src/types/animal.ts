// ? Temporary type until the DB is ready to be hooked up (˵◝ ⩊  ◜˵マ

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

    // ! -- The below entries are not in the DB and should be removed later -- ! //
    image_url: string;
    image_alt: string;
}