/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { type Animal, type AnimalCard, type image, type PendingImage } from "../types/animal";
import {supabase} from "../lib/supabase";

// ? This stores the list of animals. This should be hooked up to the DB once it's ready.

let sp = supabase

/**
 * @summary Converts an animal image storage path into a public URL.
 * @param path Image path in Supabase storage.
 * @returns A public image URL, or null when no path is provided.
 */
function getAnimalImageUrl(path: string | null | undefined): string | null {
    if (!path) return null;

    return supabase.storage
        .from('animal_images')
        .getPublicUrl(path).data.publicUrl;
}

export const AnimalService = {
    // Retrieves all entries in the cards view of the data base
    // Function is Asynchronous due to processing delays from supabase and returns the promise of an animalCard list
    /*
    SCEMA: 
        animal_id       int
        name            string
        species         string
        breed           string
        sex             string
        biography       string
        size            string
        age             int
        primary_image (url)     string
        adoptions_status        string
    */
    async getAllCards(): Promise<AnimalCard[]> {
        //basic select query
        const {data, error} = await sp
        .from('animal_card_view')
        .select('*')

        if(error) throw error;

        //the view stores only a part of the url for any given image
        //such effectively /id/a;lkjdfaskfjfilename.jpg
        //this map asks superbase to provide the urls of the specified images
        const animalsWithImages = data.map(animal => ({
            ...animal,
            primary_image: getAnimalImageUrl(animal.primary_image)
        }));

        return animalsWithImages
    },

     /**
      * @summary Fetches complete animal records with public primary image URLs.
      * @returns The available animal records.
      */
     async getAllAnimals(): Promise<Animal[]> {
        const {data, error} = await sp
        .from('animal_details_view')
        .select('*')
        
        if(error) throw error;

       const animalsWithImages = data.map(animal => {
            const primaryImagePath =
                animal.images?.find((animalImage: image) => animalImage.primary)?.path ??
                animal.images?.[0]?.path ??
                animal.primary_image;

            return {
                ...animal,
                Name: animal.name,
                primary_image: getAnimalImageUrl(primaryImagePath)
            };
        });

        return animalsWithImages
    },

    /**
     * @summary Fetches a single animal and normalizes its image URLs.
     * @param id Animal identifier.
     * @returns The animal record, or null when it cannot be retrieved.
     */
    async getById(id: number): Promise<Animal | null> {
        const {data, error} = await sp
        .from('animal_details_view')
        .select('*')
        .eq('animal_id', id)
        .single();
        if(error) throw error;

        const animal = { ...data, Name: data.name } as Animal
        

        const animalWithImages = {
            ...animal,
            images: animal.images.map(image => ({
                ...image,
                path: getAnimalImageUrl(image.path) ?? image.path
            }))
        };
        return animalWithImages
    },

   /**
    * @summary Deletes an animal record.
    * @param id Animal identifier.
    * @returns A promise that resolves after the animal is deleted.
    */
   async delete(id: number): Promise<void> {
    const { error } = await sp
        .from('animal')
        .delete()
        .eq('animal_id', id);

    if (error) throw error;
    },

    //builds a new animal entry
    /*
    Ommissions reasoning:
        id is auto generated in supabase
        images requires action on multiple tables so it has it's own function
        and is handles seperately from creating an animal
    */
    async add(newAnimal: Omit<Animal, 'animal_id' | 'images'>): Promise<Animal> {
    const {data, error } = await sp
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
        }).select('animal_id').single();;

        
        if (error) throw error;

        const result = await this.getById(data.animal_id); //check the new addition can be queried
        if (!result) throw new Error("New Entry Not retrievable");
        return result;
    },

    /**
     * @summary Updates an existing animal record.
     * @param updatedAnimal Animal fields and identifier to update.
     * @returns A promise that resolves after the animal is updated.
     */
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

    /**
     * @summary Uploads an animal image and creates its database record.
     * @param animalId Animal identifier.
     * @param pendingImage Image file and metadata to upload.
     * @param sequence Display sequence for the image.
     * @returns The newly created image database record.
     */
    async uploadImage(animalId: number,pendingImage: PendingImage,sequence: number) {
    // Generate a unique filename
    const fileName = `${animalId}/${crypto.randomUUID()}-${pendingImage.file.name}`; // random str appends the file name to ensure non-duplicates

    // Upload the actual file
    const { error: uploadError } = await sp.storage
        .from('animal_images')
        .upload(fileName, pendingImage.file);

    if (uploadError) throw uploadError;

    // Create the database record
    const { data, error: insertError } = await sp
        .from('animal_images')
        .insert({
            animal_id: animalId,
            path: fileName,
            primary: pendingImage.primary,
            image_sequence: sequence,
            alt_text: pendingImage.alt_text
        })
        .select()
        .single();

    // If database insertion fails, remove the uploaded file
    if (insertError) {
        await sp.storage
            .from('animal_images')
            .remove([fileName]);

        throw insertError;
    }

    return data;
},

/**
 * @summary Deletes an animal image from storage and the database.
 * @param img Animal image record to delete.
 * @returns A promise that resolves after both image records are deleted.
 */
async deleteImage(img: image) {
    // Delete physical file
    const { error: storageError } = await sp.storage
        .from('animal_images')
        .remove([img.path]);

    if (storageError) throw storageError;

    // Delete database record
    const { error: dbError } = await sp
        .from('animal_images')
        .delete()
        .eq('image_id', img.image_id);

    if (dbError) throw dbError;
},
};