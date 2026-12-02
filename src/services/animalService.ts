import { type Animal, type AnimalCard, type image, type PendingImage } from "../types/animal";
import {supabase} from "../lib/supabase";

// ? This stores the list of animals. This should be hooked up to the DB once it's ready.

let sp = supabase

function getAnimalImageUrl(path: string | null | undefined): string | null {
    if (!path) return null;

    return supabase.storage
        .from('animal_images')
        .getPublicUrl(path).data.publicUrl;
}

export const AnimalService = {
    async getAllCards(): Promise<AnimalCard[]> {
        const {data, error} = await sp
        .from('animal_card_view')
        .select('*')

        if(error) throw error;

        const animalsWithImages = data.map(animal => ({
            ...animal,
            primary_image: getAnimalImageUrl(animal.primary_image)
        }));

        return animalsWithImages
    },

     async getAllAnimals(): Promise<Animal[]> {
        const {data, error} = await sp
        .from('animal_details_view')
        .select('*')
        
        if(error) throw error;

       const animalsWithImages = data.map(animal => {
            const primaryImagePath =
                animal.images?.find((image) => image.primary)?.path ??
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

        const result = await this.getById(data.animal_id);
        if (!result) throw new Error("Animal was created but could not be retrieved.");
        return result;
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

    async uploadImage(animalId: number,pendingImage: PendingImage,sequence: number) {
    // Generate a unique filename
    const fileName = `${animalId}/${crypto.randomUUID()}-${pendingImage.file.name}`;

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