import { useState } from 'react';
import type { Animal } from './types/animal';
import { AnimalService } from './services/animalService';

// ? Placeholder admin dashboard to test the CMS. Feel free to change as necessary!

function AdminDashboard() {
    // ? Local state so the form updates automatically when an update is sent.
    const [animals, setAnimals] = useState<Animal[]>(AnimalService.getAll());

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

    const handleCreate = (e: React.SubmitEvent) => {
        e.preventDefault();

        // ! All of this is VERY placeholder and hack-y.
        const newAnimal: Animal = {
            animal_id: Date.now(),      // ? Using this as a placeholder random number generator for IDs
            Name: name,
            species: species,
            breed: breed,
            date_of_birth: date_of_birth,
            sex: sex,
            arrival_date: String(Date.now()),
            biography: biography,
            care_level: Number(care_level),
            care_needs: care_needs,
            vaccinated: Boolean(vaccinated),
            spay_neuter: Boolean(spay_neuter),
            size: size,
            adoption_status: 'Available',
            image_url: image_url,
            image_alt: image_alt,
        };

        const updatedList = AnimalService.add(newAnimal);
        setAnimals(updatedList);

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
    }

    return (
        <div className="admin-container">
            <h1>Shelter Management CMS</h1>

            { /* Animal Creation Form */ }
            <form onSubmit={handleCreate} className='animal-form'>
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
                <button type='submit'>Add Animal</button>
            </form>

            { /* "Table" for managing animals */ }
            <div className="animal-table">
                {animals.map(animal => (
                    <div key={animal.animal_id} className="admin-row">
                        <span>{animal.Name} ({animal.species})</span>
                        <button onClick={() => {
                            const updatedList = AnimalService.delete(animal.animal_id);
                            setAnimals(updatedList);
                        }}>
                            Delete
                        </button>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default AdminDashboard