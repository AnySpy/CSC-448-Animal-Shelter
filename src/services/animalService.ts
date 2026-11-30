import { mockAnimals } from "../data/mockAnimals";
import { type Animal, type AnimalCard, type image } from "../types/animal";
import {supabase} from "../lib/supabase";

// ? This stores the list of animals. This should be hooked up to the DB once it's ready.

let sp = supabase
let animalList: Animal[] = [...mockAnimals]

export const AnimalService = {
    async getAllCards(): Promise<AnimalCard[]> {
        const {data, error} = await sp
        .from('animal_card_view')
        .select('*')

        if(error) throw error;

        const animalsWithImages = data.map(animal => ({
            ...animal,
            primary_image: animal.primary_image
            ? supabase.storage
                .from('animal_images')
                .getPublicUrl(animal.primary_image).data.publicUrl
            : null
        }));

        return animalsWithImages
    },

     async getAllAnimals(): Promise<Animal[]> {
        const {data, error} = await sp
        .from('animal_details_view')
        .select('*')
        
        if(error) throw error;

       const animalsWithImages = data.map(animal => ({
            ...animal,
            Name: animal.name,
            primary_image: animal.primary_image
            ? supabase.storage
                .from('animal_images')
                .getPublicUrl(animal.primary_image).data.publicUrl
            : null
        }));

        return animalsWithImages
    },

    async getById(id: number): Promise<Animal | null> {
        const {data, error} = await sp
        .from('animal_details_view')
        .select('*')
        .eq('animal_id', id)
        .single();
        if(error) throw error;

        const animal = data as Animal
        

        const animalWithImages = {
            ...animal,
            images: animal.images.map(image => ({
                ...image,
                path: supabase.storage
                .from('animal_images')
                .getPublicUrl(image.path).data.publicUrl
            }))
        };
        console.log('animal images: ', animalWithImages.images)
        return animalWithImages
    },

   async delete(id: number): Promise<void> {
    const { error } = await sp
        .from('animal')
        .delete()
        .eq('animal_id', id);

    if (error) throw error;
    },

    async add(newAnimal: Omit<Animal, 'animal_id' | 'images'>): Promise<void> {
    const { error } = await sp
        .from('animal')
        .insert({
            name: newAnimal.Name,
            species: newAnimal.species,
            breed: newAnimal.breed,
            date_of_birth: newAnimal.date_of_birth,
            sex: newAnimal.sex,
            arrival_date: newAnimal.arrival_date,
            biography: newAnimal.biography,
            care_level: newAnimal.care_level,
            care_needs: newAnimal.care_needs,
            vaccinated: newAnimal.vaccinated,
            spay_neuter: newAnimal.spay_neuter,
            size: newAnimal.size,
        });

        if (error) throw error;
    },

    async update(updatedAnimal: Animal): Promise<void> {
        const { error } = await sp
            .from('animal')
            .update({
                name: updatedAnimal.Name,
                species: updatedAnimal.species,
                breed: updatedAnimal.breed,
                date_of_birth: updatedAnimal.date_of_birth,
                sex: updatedAnimal.sex,
                biography: updatedAnimal.biography,
                care_level: updatedAnimal.care_level,
                care_needs: updatedAnimal.care_needs,
                vaccinated: updatedAnimal.vaccinated,
                spay_neuter: updatedAnimal.spay_neuter,
                size: updatedAnimal.size
            })
            .eq('animal_id', updatedAnimal.animal_id);

        if (error) throw error;
    },
};