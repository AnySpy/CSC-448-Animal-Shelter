/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { type Animal } from '../types/animal'

// ? Temporary data until the DB is ready to be hooked up ≽^•⩊•^≼

export const mockAnimals: Animal[] = [
    {
        animal_id: 1,
        Name: "Barnaby",
        species: "Dog",
        breed: "Golden Retriever",
        date_of_birth: "2020-05-14",
        sex: "Male",
        arrival_date: "2023-01-10",
        biography: "Friendly and energetic",
        care_level: 2,
        care_needs: "Requires daily walks",
        vaccinated: true,
        spay_neuter: true,
        size: "Large",
        adoption_status: "Available",
        images: [{
            animal_id: 1,
            image_id: 1,
            path: "https://www.akc.org/wp-content/uploads/2021/09/Golden-Retriever-head-portrait-outdoors.jpg",
            primary: true,
            image_sequence: 0,
            alt_text: "sample"
        }],
    },
    {
        animal_id: 2,
        Name: "Luna",
        species: "Cat",
        breed: "Siamese Mix",
        date_of_birth: "2021-08-22",
        sex: "Female",
        arrival_date: "2023-03-15",
        biography: "Calm and loves sunny windows.",
        care_level: 1,
        care_needs: "Indoor only.",
        vaccinated: true,
        spay_neuter: true,
        size: "Medium",
        adoption_status: "Available",
        images: [{
            animal_id: 2,
            image_id: 2,
            path: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTDCTkdJUVHvnwCSv4zDZf8TgTjZ6r5Lw72iTQCt9oFXfhMbkyVbcwWhXg&s=10",
            primary: true,
            image_sequence: 0,
            alt_text: "sample"
        }],
    }
]