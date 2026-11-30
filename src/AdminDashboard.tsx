import React, { useState, useEffect } from 'react';
import type { Animal } from './types/animal';
import { AnimalService } from './services/animalService';
// import { mockAnimals } from './data/mockAnimals';
import type { Account } from './types/account';
import { AccountService } from './services/accountService';

import './AdminDashboard.css';

// ? Placeholder admin dashboard to test the CMS. Feel free to change as necessary!

function AdminDashboard() {
    const [animals, setAnimals] = useState<Animal[]>([]);
    useEffect(() => 
    {
        async function loadAnimals() {
            try{
                const results = await AnimalService.getAllAnimals();
                setAnimals(results);
            } catch(error) {
                console.error('Error loading animals: ', error)
            }
        }
    
        loadAnimals();
    }, [])

    console.log(animals[0])
    // ? Local state so the form updates automatically when an update is sent.
    // ! This is just removed so the build compiles. When we're ready to use it again, it's good to be uncommented :)
    // const [animals, setAnimals] = useState<Animal[]>([...mockAnimals]);
    const [isAnimalModalOpen, setIsAnimalModalOpen] = useState(false);
    const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);
    const [isAnimalsOpen, setIsAnimalsOpen] = useState(false);

    const [users, setUsers] = useState<Account[]>(AccountService.getAll());
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<Account | null>(null);
    const [isUsersOpen, setIsUsersOpen] = useState(false);

    // ? Creation states for animal form inputs
    // ! I removed "id" so it compiles. Once we get around to using the id portion, we can add it back
    const [, setId] = useState<number>()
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

    // ? Creation states for user form inputs
    const [first_name, setFirstName] = useState('');
    const [last_name, setLastName] = useState('');
    const [u_date_of_birth, setUDOB] = useState('');
    const [phone_number, setPhoneNumber] = useState('');
    const [role, setRole] = useState('');

    const resetAnimalForm = () => {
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
        
        setEditingAnimal(null);
    };
    
    const handleAnimalOpenCreate = () => {
        resetAnimalForm();
        setIsAnimalModalOpen(true);
    }

    const handleAnimalOpenEdit = (animal: Animal) => {
        setEditingAnimal(animal);
        setId(animal.animal_id)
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
        setImageURL(animal.images.find(image => image.primary)?.path ?? animal.images[0]?.path ?? '');
        setIsAnimalModalOpen(true);
    }

    const handleAnimalCloseModal = () => {
        resetAnimalForm();
        setIsAnimalModalOpen(false);
    }

    //!!!!!! NEEDS REWRITE FOR SUBMSSION TO SUPABASE
    const handleAnimalSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();

        // ? In the DB, this will all be bound to a single action. I just went through and made it really silly first so I can fix it later.
        const parsedVaccinated = vaccinated.toLowerCase() === 'true' || vaccinated === 'yes' || vaccinated === '1';
        const parsedSpayNeuter = spay_neuter.toLowerCase() === 'true' || spay_neuter === 'yes' || spay_neuter === '1';
        const imagePath = image_url.trim();

        if (editingAnimal) {
            const primaryImage = editingAnimal.images.find(image => image.primary) ?? editingAnimal.images[0];
            const images = imagePath
                ? primaryImage
                    ? editingAnimal.images.map(image =>
                        image === primaryImage ? { ...image, path: imagePath, primary: true } : image
                    )
                    : [
                        ...editingAnimal.images,
                        {
                            animal_id: editingAnimal.animal_id,
                            image_id: Date.now(),
                            path: imagePath,
                            primary: true,
                            image_sequence: 0,
                        },
                    ]
                : editingAnimal.images.filter(image => image !== primaryImage);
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
                images,
            };

            const updatedList = AnimalService.update(updatedAnimal);
            setAnimals(updatedList);
        } else {
            const animalId = Date.now();
            const newAnimal: Animal = {
                animal_id: animalId,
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
                images: imagePath
                    ? [{
                        animal_id: animalId,
                        image_id: animalId,
                        path: imagePath,
                        primary: true,
                        image_sequence: 0,
                    }]
                    : [],
            };

            const updatedList = AnimalService.add(newAnimal);
            setAnimals(updatedList);
        }

        handleAnimalCloseModal();
    };

    const resetUserForm = () => {
        setFirstName('');
        setLastName('');
        setUDOB('');
        setPhoneNumber('');
        setRole('');

        setEditingUser(null);
    }

    const handleUserOpenCreate = () => {
        resetUserForm();
        setIsUserModalOpen(true);
    }

    const handleUserOpenEdit = (user: Account) => {
        setEditingUser(user);
        setFirstName(user.first_name);
        setLastName(user.last_name);
        setUDOB(user.date_of_birth);
        setPhoneNumber(user.phone_number);
        setRole(user.role);
        setIsUserModalOpen(true);
    }

    const handleUserCloseModal = () => {
        resetUserForm();
        setIsUserModalOpen(false);
    }

    const handleUserSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();

        if (editingUser) {
            const updatedUser: Account = {
                ...editingUser,
                first_name: first_name,
                last_name,
                date_of_birth: u_date_of_birth,
                phone_number,
                role
            };

            const updatedList = AccountService.update(updatedUser);
            setUsers(updatedList);
        } else {
            const newUser: Account = {
                // ? Just a random ID generator
                account_id: Date.now(),
                first_name,
                last_name,
                date_of_birth: u_date_of_birth,
                phone_number,
                role
            };

            const updatedList = AccountService.add(newUser);
            setUsers(updatedList);
        }

        handleUserCloseModal();
    };

    return (
        <div className="admin-container">
            <h1>Shelter Management CMS</h1>
            
            { /* "Table" for managing animals */ }
            <div className='admin-section'>
                <div className='admin-section-header'>
                    <button
                        type='button'
                        className='section-toggle'
                        onClick={() => setIsAnimalsOpen(prev => !prev)}
                        aria-expanded={isAnimalsOpen}
                    >
                        <span>Animals ({animals.length})</span>
                        <span className='toggle-indicator'>{isAnimalsOpen ? '^' : '>'}</span>
                    </button>
                    <button
                        type='button'
                        className='section-add-btn'
                        onClick={handleAnimalOpenCreate}
                    >
                        Add Animal
                    </button>
                </div>

                {isAnimalsOpen && (
                    <div className="animal-table">
                        {animals.map(animal => (
                            <div key={animal.animal_id} className="admin-row">
                                <span>{animal.Name} ({animal.species})</span>
                                <div>
                                    <button onClick={() => handleAnimalOpenEdit(animal)}>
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
                )}
            </div>

            { /* "Table" for managing users */ }
            <div className="admin-section">
                <div className="admin-section-header">
                    <button
                        type="button"
                        className="section-toggle"
                        onClick={() => setIsUsersOpen(prev => !prev)}
                        aria-expanded={isUsersOpen}
                    >
                        <span>Users ({users.length})</span>
                        <span className="toggle-indicator">{isUsersOpen ? '^' : '>'}</span>
                    </button>

                    <button
                        type="button"
                        className="section-add-btn"
                        onClick={handleUserOpenCreate}
                    >
                        Add User
                    </button>
                </div>

                {isUsersOpen && (
                    <div className="user-table">
                        {users.map(user => (
                            <div key={user.account_id} className="admin-row">
                                <span>{user.first_name} {user.last_name}</span>
                                <div>
                                    <button type="button" onClick={() => handleUserOpenEdit(user)}>
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const updatedList = AccountService.delete(user.account_id);
                                            setUsers(updatedList);
                                        }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            { /* Popup for adding animal */ }
            {isAnimalModalOpen && (
                <div className='modal-backdrop'>
                    <div className='modal-content'>
                        <h2>{editingAnimal ? 'Editing Animal' : 'Add New Animal'}</h2>
                        <form onSubmit={handleAnimalSubmit} className='animal-form'>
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
                                type='file'
                                accept='image/*'
                                placeholder='image files'
                                multiple
                                onChange={(e) => {
                                    if (e.target.files) {
                                        // ! Commented out for now so this compiles. It can be added back once setImgFiles() is declared
                                        // setImgFiles(Array.from(e.target.files));
                                    }
                                }}
                            />
                            <div className='modal-actions'>
                                <button type='submit'>
                                    {editingAnimal ? 'Update Animal' : 'Save Animal'}
                                </button>
                                <button type='button' onClick={handleAnimalCloseModal}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            { /* Popup for adding user */ }
            {isUserModalOpen && (
                <div className='modal-backdrop'>
                    <div className='modal-content'>
                        <h2>{editingUser ? 'Editing User' : 'Add New User'}</h2>
                        <form onSubmit={handleUserSubmit} className='animal-form'>
                            <input
                                type='text'
                                placeholder='first name'
                                value={first_name}
                                onChange={e => setFirstName(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='last name'
                                value={last_name}
                                onChange={e => setLastName(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='date of birth'
                                value={u_date_of_birth}
                                onChange={e => setUDOB(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='phone number'
                                value={phone_number}
                                onChange={e => setPhoneNumber(e.target.value)}
                            />
                            <input
                                type='text'
                                placeholder='role'
                                value={role}
                                onChange={e => setRole(e.target.value)}
                            />
                            <div className='modal-actions'>
                                <button type='submit'>
                                    {editingUser ? 'Update User' : 'Save User'}
                                </button>
                                <button type='button' onClick={handleUserCloseModal}>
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