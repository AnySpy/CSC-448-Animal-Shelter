import { mockAnimals } from "../data/mockAnimals";
import { type Animal } from "../types/animal";

// ? This stores the list of animals. This should be hooked up to the DB once it's ready.

let animalList: Animal[] = [...mockAnimals]

export const AnimalService = {
    getAll(): Animal[] {
        return animalList;
    },

    getById(id: number): Animal | undefined {
        return animalList.find(animal => animal.animal_id === id);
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