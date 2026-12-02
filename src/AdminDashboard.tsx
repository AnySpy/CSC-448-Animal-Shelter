import React, { useState, useEffect } from 'react';
import type { Animal, image, PendingImage } from './types/animal';
import { AnimalService } from './services/animalService';
// import { mockAnimals } from './data/mockAnimals';
import type { Account } from './types/account';
import { AccountService } from './services/accountService';
import SearchAndFilter, { filterItemsBySearch, type SearchFilter } from './SearchAndFilter';

import './AdminDashboard.css';

// ? Placeholder admin dashboard to test the CMS. Feel free to change as necessary!

type AdminDashboardProps = {
    section?: 'all' | 'animals' | 'users';
};

function AdminDashboard({ section = 'all' }: AdminDashboardProps) {
    const [animals, setAnimals] = useState<Animal[]>([]);
    useEffect(() => 
    {
        if (section === 'users') return;

        async function loadAnimals() {
            try{
                const results = await AnimalService.getAllAnimals();
                setAnimals(results);
            } catch(error) {
                console.error('Error loading animals: ', error)
            }
        }
    
        loadAnimals();
    }, [section])

    // ? Local state so the form updates automatically when an update is sent.
    // ! This is just removed so the build compiles. When we're ready to use it again, it's good to be uncommented :)
    // const [animals, setAnimals] = useState<Animal[]>([...mockAnimals]);
    const [isAnimalModalOpen, setIsAnimalModalOpen] = useState(false);
    const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);
    const [isAnimalsOpen, setIsAnimalsOpen] = useState(section === 'animals');
    const [animalSearch, setAnimalSearch] = useState('');
    const [animalSpeciesFilter, setAnimalSpeciesFilter] = useState('');
    const [animalStatusFilter, setAnimalStatusFilter] = useState('');

    const [users, setUsers] = useState<Account[]>(AccountService.getAll());
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<Account | null>(null);
    const [isUsersOpen, setIsUsersOpen] = useState(section === 'users');
    const [userSearch, setUserSearch] = useState('');
    const [userRoleFilter, setUserRoleFilter] = useState('');

    // ? Creation states for animal form inputs
    // ! I removed "id" so it compiles. Once we get around to using the id portion, we can add it back
    //const [, setId] = useState<number>()
    const [name, setName] = useState('');
    const [species, setSpecies] = useState('');
    const [breed, setBreed] = useState('');
    const [date_of_birth, setDOB] = useState('');
    const [sex, setSex] = useState('');
    const [biography, setBiography] = useState('');
    const [care_level, setCareLevel] = useState('');
    const [care_needs, setCareNeeds] = useState('');
    const [vaccinated, setVaccinated] = useState<boolean>(false);
    const [spay_neuter, setSpayNeuter] = useState<boolean>(false);
    const [size, setSize] = useState('');
    const [images, setImages] = useState<image[]>([]); //empty array of images from supabase
    const [imgFiles, setImgFiles] = useState<PendingImage[]>([]) //empty list of files for when images need to be uploaded.
    const [deletedImages, setDeletedImages] = useState<image[]>([]);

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
        setVaccinated(false);
        setSpayNeuter(false);
        setSize('');

        setImages([]);
        setImgFiles([]);
        setDeletedImages([]);

        setEditingAnimal(null);
    };

    const handleAnimalOpenCreate = () => {
        resetAnimalForm();
        setIsAnimalModalOpen(true);
    };

    const handleAnimalOpenEdit = (animal: Animal) => {
        resetAnimalForm();

        setEditingAnimal(animal);
        setName(animal.Name);
        setSpecies(animal.species);
        setBreed(animal.breed);
        setDOB(animal.date_of_birth);
        setSex(animal.sex);
        setBiography(animal.biography);
        setCareLevel(String(animal.care_level));
        setCareNeeds(animal.care_needs);
        setVaccinated(animal.vaccinated);
        setSpayNeuter(animal.spay_neuter);
        setSize(animal.size);
        setImages(animal.images ?? []);

        setIsAnimalModalOpen(true);
    };

    const handleAnimalCloseModal = () => {
        resetAnimalForm();
        setIsAnimalModalOpen(false);
    }


    const handleAnimalSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            const animalData = {
                Name: name,
                species,
                breed,
                date_of_birth,
                sex,
                biography,
                care_level: Number(care_level),
                care_needs,
                vaccinated,
                spay_neuter,
                size
            };

            let animalId: number;

            if (editingAnimal) {
                // Updating an existing animal
                animalId = editingAnimal.animal_id;
                await AnimalService.update({ ...editingAnimal, ...animalData });
            } else {
                // Creating a new animal
                const result = await AnimalService.add({
                    ...animalData,
                    arrival_date: new Date().toISOString().slice(0, 10),
                    adoption_status: 'Available'
                });

                animalId = result.animal_id;
            }

            // Upload new images
            for (let i = 0; i < imgFiles.length; i++) {
                await AnimalService.uploadImage(animalId, imgFiles[i], images.length + i + 1);
            }

            // Delete removed images
            for (const img of deletedImages) {
                await AnimalService.deleteImage(img);
            }

            // Refresh the animal list from Supabase
            const results = await AnimalService.getAllAnimals();
            setAnimals(results);

            handleAnimalCloseModal();

        } catch (error) {
            console.error('Error saving animal:', error);
            if (error instanceof Error) {
                console.error('Error message:', error.message);
            }
        }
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

    const animalSpeciesOptions = [...new Set(animals.map((animal) => animal.species).filter(Boolean))]
        .sort((left, right) => left.localeCompare(right));
    const animalStatusOptions = [...new Set(animals.map((animal) => animal.adoption_status).filter(Boolean))]
        .sort((left, right) => left.localeCompare(right));
    const userRoleOptions = [...new Set(users.map((user) => user.role).filter(Boolean))]
        .sort((left, right) => left.localeCompare(right));
    const animalFilters: SearchFilter<Animal>[] = [
        {
            id: 'species',
            label: 'Filter animals by species',
            allLabel: 'All species',
            value: animalSpeciesFilter,
            options: animalSpeciesOptions,
            getValue: (animal) => animal.species,
            onChange: setAnimalSpeciesFilter,
        },
        {
            id: 'adoption-status',
            label: 'Filter animals by adoption status',
            allLabel: 'All adoption statuses',
            value: animalStatusFilter,
            options: animalStatusOptions,
            getValue: (animal) => animal.adoption_status,
            onChange: setAnimalStatusFilter,
        },
    ];
    const userFilters: SearchFilter<Account>[] = [
        {
            id: 'role',
            label: 'Filter users by role',
            allLabel: 'All roles',
            value: userRoleFilter,
            options: userRoleOptions,
            getValue: (user) => user.role,
            onChange: setUserRoleFilter,
        },
    ];
    const filteredAnimals = filterItemsBySearch(animals, animalSearch, (animal) => animal.Name, animalFilters);
    const filteredUsers = filterItemsBySearch(
        users,
        userSearch,
        (user) => `${user.first_name} ${user.last_name}`,
        userFilters,
    );

    return (
        <div className={`admin-container${section === 'all' ? '' : ' account-cms-container'}`}>
            {section === 'all' && <h1>Shelter Management CMS</h1>}
            
            {section !== 'users' && <>
            { /* "Table" for managing animals */ }
            <div className='admin-section'>
                <div className='admin-section-header'>
                    <button
                        type='button'
                        className='section-toggle'
                        onClick={() => setIsAnimalsOpen(prev => !prev)}
                        aria-expanded={isAnimalsOpen}
                    >
                        <span>Total Animals: {animals.length}</span>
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
            </div>
            
                {isAnimalsOpen && (
                    <div className="animal-table">
                        <SearchAndFilter
                            searchTerm={animalSearch}
                            searchLabel="Search animals by name"
                            searchPlaceholder="Search animal names"
                            onSearchChange={setAnimalSearch}
                            filters={animalFilters}
                        />
                        {filteredAnimals.length === 0 ? (
                            <p className="admin-list-empty">No animals match your search and filters.</p>
                        ) : (
                            filteredAnimals.map((animal) => (
                                <div key={animal.animal_id} className="admin-row">
                                    {animal.primary_image && (
                                        <img
                                            className="animal-cms-card-image"
                                            src={animal.primary_image}
                                            alt={`Photo of ${animal.Name}`}
                                            loading="lazy"
                                        />
                                    )}
                                    <span>{animal.Name} ({animal.species})</span>
                                    <div>
                                        <button onClick={() => handleAnimalOpenEdit(animal)}>
                                            Edit
                                        </button>
                                        <button onClick={async () => {
                                            try {
                                                await AnimalService.delete(animal.animal_id);
                                                const updatedList = await AnimalService.getAllAnimals();
                                                setAnimals(updatedList);
                                            } catch (error) {
                                                console.error('Error deleting animal:', error);
                                            }
                                        }}>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </>}

            {section !== 'animals' && <>
            { /* "Table" for managing users */ }
            <div className="admin-section">
                <div className="admin-section-header">
                    <button
                        type="button"
                        className="section-toggle"
                        onClick={() => setIsUsersOpen(prev => !prev)}
                        aria-expanded={isUsersOpen}
                    >
                        <span>Total Users: {users.length}</span>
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
                        <SearchAndFilter
                            searchTerm={userSearch}
                            searchLabel="Search users by name"
                            searchPlaceholder="Search user names"
                            onSearchChange={setUserSearch}
                            filters={userFilters}
                        />
                        {filteredUsers.length === 0 ? (
                            <p className="admin-list-empty">No users match your search and filters.</p>
                        ) : (
                            filteredUsers.map((user) => (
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
                            ))
                        )}
                    </div>
                )}
            </div>
            </>}

            { /* Popup for adding animal */ }
            {section !== 'users' && isAnimalModalOpen && (
                <div className='modal-backdrop'>
                    <div className='modal-content'>
                        <h2>{editingAnimal ? 'Editing Animal' : 'Add New Animal'}</h2>
                        
                            <form onSubmit={handleAnimalSubmit} className='animal-form'>
                                <label htmlFor="animal-name">Name</label>
                                <input
                                    id="animal-name"
                                    type="text"
                                    placeholder="Name"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                />

                                <label htmlFor="animal-species">Type</label>
                                <select
                                    id="animal-species"
                                    value={species}
                                    onChange={e => setSpecies(e.target.value)}
                                >
                                    <option value="">Select species</option>
                                    <option value="cat">Cat</option>
                                    <option value="dog">Dog</option>
                                </select>

                                <label htmlFor="animal-breed">Breed</label>
                                <input
                                    id="animal-breed"
                                    type="text"
                                    placeholder="Breed"
                                    value={breed}
                                    onChange={e => setBreed(e.target.value)}
                                />

                                <label htmlFor="animal-date-of-birth">Date of Birth</label>
                                <input
                                    id="animal-date-of-birth"
                                    type="date"
                                    value={date_of_birth}
                                    onChange={e => setDOB(e.target.value)}
                                />

                                <label htmlFor="animal-sex">Gender</label>
                                <select
                                    id="animal-sex"
                                    value={sex}
                                    onChange={e => setSex(e.target.value)}
                                >
                                    <option value="">Select gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                </select>

                                <label htmlFor="animal-biography">Bio</label>
                                <textarea
                                    id="animal-biography"
                                    placeholder="Animal biography"
                                    value={biography}
                                    onChange={e => setBiography(e.target.value)}
                                />

                                <label htmlFor="animal-care-level">Care Level</label>
                                <select
                                    id="animal-care-level"
                                    value={care_level}
                                    onChange={e => setCareLevel(e.target.value)}
                                >
                                    <option value="">Select care level</option>
                                    <option value="0">0</option>
                                    <option value="1">1</option>
                                    <option value="2">2</option>
                                    <option value="3">3</option>
                                </select>

                                <label htmlFor="animal-care-needs">Care Needs</label>
                                <textarea
                                    id="animal-care-needs"
                                    placeholder="Describe care needs"
                                    value={care_needs}
                                    onChange={e => setCareNeeds(e.target.value)}
                                />

                                <label htmlFor="animal-vaccinated">Vaccinated</label>
                                <select
                                    id="animal-vaccinated"
                                    value={vaccinated ? "true" : "false"}
                                    onChange={e => setVaccinated(e.target.value === "true")}
                                >
                                    <option value="true">Yes</option>
                                    <option value="false">No</option>
                                </select>

                                <label htmlFor="animal-spay-neuter">Spayed/Neutered</label>
                                <select
                                    id="animal-spay-neuter"
                                    value={spay_neuter ? "true" : "false"}
                                    onChange={e => setSpayNeuter(e.target.value === "true")}
                                >
                                    <option value="true">Yes</option>
                                    <option value="false">No</option>
                                </select>

                                <label htmlFor="animal-size">Size</label>
                                <select
                                    id="animal-size"
                                    value={size}
                                    onChange={e => setSize(e.target.value)}
                                >
                                    <option value="">Select size</option>
                                    <option value="small">Small</option>
                                    <option value="medium">Medium</option>
                                    <option value="large">Large</option>
                                </select>

                                <div className='modal-actions'>
                                    <button type='submit'>
                                        {editingAnimal ? 'Update Animal' : 'Save Animal'}
                                    </button>
                                    <button type='button' onClick={handleAnimalCloseModal}>
                                        Cancel
                                    </button>
                                </div>


                             {/* Image Manager */}
                            <div className="image-management">
                                <h3>Animal Images</h3>

                                <div className="image-list">

                                    {/* Existing uploaded images */}
                                    {images.map((img, index) => (
                                        <div className="image-row" key={img.image_id}>

                                            <span>
                                                {img.path.split('/').pop()}
                                            </span>

                                            <select
                                                value={img.primary ? "yes" : "no"}
                                                onChange={(e) => {
                                                    const isPrimary = e.target.value === "yes";

                                                    setImages(prev => prev.map((image, i) => ({
                                                        ...image,
                                                        primary: isPrimary
                                                            ? i === index
                                                            : i === index ? false : image.primary
                                                    })));
                                                }}
                                            >
                                                <option value="yes">Primary</option>
                                                <option value="no">Not Primary</option>
                                            </select>

                                            <span>{index + 1}</span>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setDeletedImages(prev => [...prev, img]);

                                                    setImages(prev =>
                                                        prev.filter(image => image.image_id !== img.image_id)
                                                    );
                                                }}>
                                                Delete
                                            </button>

                                            <input
                                                className="image-alt"
                                                type="text"
                                                placeholder="Image alt text..."
                                                value={img.alt_text ?? ""}
                                                onChange={(e) => {
                                                    setImages(prev => prev.map((image, i) =>
                                                        i === index
                                                            ? { ...image, alt_text: e.target.value }
                                                            : image
                                                    ));
                                                }}
                                            />
                                        </div>
                                    ))}

                                    {/* Newly selected files */}
                                    {imgFiles.length > 0 && (
                                        <>
                                            <div className="new-images-label">
                                                New Images (Pending Upload)
                                            </div>

                                            {imgFiles.map((img, index) => (
                                                <div className="image-entry" key={`${img.file.name}-${index}`}>

                                                    <span>{img.file.name}</span>

                                                    <input
                                                        type="text"
                                                        placeholder="Image alt text..."
                                                        value={img.alt_text}
                                                        onChange={(e) => {
                                                            setImgFiles(prev => prev.map((item, i) =>
                                                                i === index
                                                                    ? { ...item, alt_text: e.target.value }
                                                                    : item
                                                            ));
                                                        }}
                                                    />

                                                    <label>
                                                        <input
                                                            type="radio"
                                                            name="primary-image"
                                                            checked={img.primary}
                                                            onChange={() => {
                                                                setImages(prev => prev.map(image => ({
                                                                    ...image,
                                                                    primary: false
                                                                })));

                                                                setImgFiles(prev => prev.map((item, i) => ({
                                                                    ...item,
                                                                    primary: i === index
                                                                })));
                                                            }}
                                                        />
                                                        Primary
                                                    </label>

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setImgFiles(prev =>
                                                                prev.filter((_, i) => i !== index)
                                                            );
                                                        }}
                                                    >
                                                        Delete
                                                    </button>

                                                </div>
                                            ))}
                                        </>
                                    )}
                                </div> 
                                

                                {/* Add image control */}
                                <div className="add-image">
                                    <label className="add-image-label">
                                        Add Image:
                                    </label>

                                    <label htmlFor="add-image-file" className="file-picker">
                                        Choose Files
                                    </label>

                                    <input
                                        id="add-image-file"
                                        className="hidden-file-input"
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={(e) => {
                                            const selectedFiles = Array.from(e.target.files ?? []);

                                            setImgFiles(prev => [
                                                ...prev,
                                                ...selectedFiles.map(file => ({
                                                    file,
                                                    alt_text: '',
                                                    primary: false
                                                }))
                                            ]);

                                            e.target.value = '';
                                        }}
                                    />
                                </div>
                            </div>
                            {/* end image manager */}
                            </form>
                            {/* end form */}
                        </div>
                        </div>
                    )}      
                    
            
            { /* Popup for adding user */ }
            {section !== 'animals' && isUserModalOpen && (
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