import React, { useState } from 'react';
import type { Animal } from './types/animal';
import { AnimalService } from './services/animalService';

import './AdminDashboard.css';

// ? Placeholder admin dashboard to test the CMS. Feel free to change as necessary!

function AdminDashboard() {
    // ? Local state so the form updates automatically when an update is sent.
    const [animals, setAnimals] = useState<Animal[]>(AnimalService.getAll());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);

    // ? Creation states for form inputs
    const [name, setName] = useState('');
    const [species, setSpecies] = useState('');
    const [breed, setBreed] = useState('');
    const [date_of_birth, setDOB] = useState('');
    const [sex, setSex] = useState('');
    const [biography, setBiography] = useState('');
    const [care_level, setCareLevel] = useState('');
    const [care_needs, setCareNeeds] = useState('');
    const [vaccinated, setVaccinated] = useState('');
    const [spay_neuter, setSpayNeuter] = useState('');
    const [size, setSize] = useState('');
    const [image_url, setImageURL] = useState('');
    const [image_alt, setImageAlt] = useState('');

    const resetForm = () => {
        setName('');
        setSpecies('');
        setBreed('');
        setDOB('');
        setSex('');
        setBiography('');
        setCareLevel('');
        setCareNeeds('');
        setVaccinated('');
        setSpayNeuter('');
        setSize('');
        setImageURL('');
        setImageAlt('');
        
        setEditingAnimal(null);
    };
    
    const handleOpenCreate = () => {
        resetForm();
        setIsModalOpen(true);
    }

    const handleOpenEdit = (animal: Animal) => {
        setEditingAnimal(animal);
        setName(animal.Name);
        setSpecies(animal.species);
        setBreed(animal.breed);
        setDOB(animal.date_of_birth);
        setSex(animal.sex);
        setBiography(animal.biography);
        setCareLevel(String(animal.care_level));
        setCareNeeds(animal.care_needs);
        setVaccinated(String(animal.vaccinated));
        setSpayNeuter(String(animal.spay_neuter));
        setSize(animal.size);
        setImageURL(animal.image_url);
        setImageAlt(animal.image_alt);
        setIsModalOpen(true);
    }

    const handleCloseModal = () => {
        resetForm();
        setIsModalOpen(false);
    }

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();

        // ? In the DB, this will all be bound to a single action. I just went through and made it really silly first so I can fix it later.
        const parsedVaccinated = vaccinated.toLowerCase() === 'true' || vaccinated === 'yes' || vaccinated === '1';
        const parsedSpayNeuter = spay_neuter.toLowerCase() === 'true' || spay_neuter === 'yes' || spay_neuter === '1';

        if (editingAnimal) {
            const updatedAnimal: Animal = {
                ...editingAnimal,
                Name: name,
                species,
                breed,
                date_of_birth,
                sex,
                biography,
                care_level: Number(care_level),
                care_needs,
                vaccinated: parsedVaccinated,
                spay_neuter: parsedSpayNeuter,
                size,
                image_url,
                image_alt,
            };

            const updatedList = AnimalService.update(updatedAnimal);
            setAnimals(updatedList);
        } else {
            const newAnimal: Animal = {
                // ? Just a random ID generator
                animal_id: Date.now(),
                Name: name,
                species,
                breed,
                date_of_birth,
                sex,
                arrival_date: String(Date.now()),
                biography,
                care_level: Number(care_level),
                care_needs,
                vaccinated: parsedVaccinated,
                spay_neuter: parsedSpayNeuter,
                size,
                adoption_status: 'Available',
                image_url,
                image_alt,
            };

            const updatedList = AnimalService.update(newAnimal);
            setAnimals(updatedList);
        }

        handleCloseModal();
    };

    return (
        <div className="admin-container">
            <h1>Shelter Management CMS</h1>

            <button onClick={handleOpenCreate}>
                Add Animal
            </button>

            { /* "Table" for managing animals */ }
            <div className="animal-table">
                {animals.map(animal => (
                    <div key={animal.animal_id} className="admin-row">
                        <span>{animal.Name} ({animal.species})</span>
                        <div>
                            <button onClick={() => handleOpenEdit(animal)}>
                                Edit
                            </button>
                            <button onClick={() => {
                                const updatedList = AnimalService.delete(animal.animal_id);
                                setAnimals(updatedList);
                            }}>
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            { /* Popup for adding animal */ }
            {isModalOpen && (
                <div className='modal-backdrop'>
                    <div className='modal-content'>
                        <h2>{editingAnimal ? 'Editing Animal' : 'Add New Animal'}</h2>
                        <form onSubmit={handleSubmit} className='animal-form'>
                            <input
                                type='text'
                                placeholder='name'
                                value={name}
                                onChange={e => setName(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='species'
                                value={species}
                                onChange={e => setSpecies(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='breed'
                                value={breed}
                                onChange={e => setBreed(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='date of birth'
                                value={date_of_birth}
                                onChange={e => setDOB(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='sex'
                                value={sex}
                                onChange={e => setSex(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='biography'
                                value={biography}
                                onChange={e => setBiography(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='care level'
                                value={care_level}
                                onChange={e => setCareLevel(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='care needs'
                                value={care_needs}
                                onChange={e => setCareNeeds(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='vaccinated'
                                value={vaccinated}
                                onChange={e => setVaccinated(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='spay neuter'
                                value={spay_neuter}
                                onChange={e => setSpayNeuter(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='size'
                                value={size}
                                onChange={e => setSize(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='image url'
                                value={image_url}
                                onChange={e => setImageURL(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='image alt'
                                value={image_alt}
                                onChange={e => setImageAlt(e.target.value)}
                            />
                            <div className='modal-actions'>
                                <button type='submit'>
                                    {editingAnimal ? 'Update Animal' : 'Save Animal'}
                                </button>
                                <button type='button' onClick={handleCloseModal}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminDashboard