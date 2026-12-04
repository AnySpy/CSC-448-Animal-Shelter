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
            primary_image: animal.primary_image
            ? supabase.storage
                .from('animal_images')
                .getPublicUrl(animal.primary_image).data.publicUrl
            : null
        }));

        return animalsWithImages
    },

    // Retrieves all entries in the details view of the data base
    // Function is Asynchronous due to processing delays from supabase and returns the promise of an animalCard list
    /*
    SCEMA: 
        animal_id       int
        name            string
        species         string
        breed           string
        date_of_Birth   date on server string in react
        sex             string
        arrival_date    date on server string in react
        biography       string
        care_level      number
        care_needs      string
        vaccinated      bool
        spay_neuter     bool
        size            string
        age             int
        images [] (url)     string
        dob_estimated       bool
        adoptions_status    string
    */
     async getAllAnimals(): Promise<Animal[]> {
        const {data, error} = await sp
        .from('animal_details_view')
        .select('*')
        
        if(error) throw error;
        //the view stores only a part of the url for any given image
        //such effectively /id/a;lkjdfaskfjfilename.jpg
        //this map asks superbase to provide the urls of the specified images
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

    //fetches an animal details row based on ID for the purposes of the Details page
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
                path: supabase.storage
                .from('animal_images')
                .getPublicUrl(image.path).data.publicUrl
            }))
        };
        return animalWithImages
    },

    //deletes an entry from the database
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

    //create a new animal object and add it to the databse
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

    //add an image to storage and builds the animal_images table entry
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

//removes from storage and database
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