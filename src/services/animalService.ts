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
        

        const animal = data as Animal
        if(error) throw error;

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

    delete(id: number): Animal[] {
        animalList = animalList.filter(animal => animal.animal_id !== id);
        return animalList;
    },

    add(newAnimal: Animal): Animal[] {
        animalList = [...animalList, newAnimal];
        return animalList;
    },

    update(updatedAnimal: Animal): Animal[] {
        animalList = animalList.map(animal =>
            animal.animal_id === updatedAnimal.animal_id ? updatedAnimal : animal
        );
        return animalList;
    }
};