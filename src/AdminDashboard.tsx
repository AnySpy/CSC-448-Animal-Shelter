/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { useState, useEffect, type SubmitEvent } from 'react';
import type { Animal, image, PendingImage } from './types/animal';
import { AnimalService } from './services/animalService';
import type { Account } from './types/account';
import { AccountService } from './services/accountService';
import SearchAndFilter, { filterItemsBySearch, type SearchFilter } from './SearchAndFilter';

import './AdminDashboard.css';

// ? Placeholder admin dashboard to test the CMS. Feel free to change as necessary!

type AdminDashboardProps = {
    section?: 'all' | 'animals' | 'users';
};

// List the role values available in the user edit form.
const assignableRoles = ['adopter', 'staff', 'manager', 'volunteer'];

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
    
    // holds the animal action statuses for forms, inputs and filters
    const [isAnimalModalOpen, setIsAnimalModalOpen] = useState(false);
    const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);
    const [isAnimalsOpen, setIsAnimalsOpen] = useState(section === 'animals');
    const [animalSearch, setAnimalSearch] = useState('');
    const [animalSpeciesFilter, setAnimalSpeciesFilter] = useState('');
    const [animalStatusFilter, setAnimalStatusFilter] = useState('');

    // Holds database-backed user rows and request/action status for the User CMS.
    const [users, setUsers] = useState<Account[]>([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [usersError, setUsersError] = useState('');
    const [editingUser, setEditingUser] = useState<Account | null>(null);
    const [userFirstName, setUserFirstName] = useState('');
    const [userLastName, setUserLastName] = useState('');
    const [userDateOfBirth, setUserDateOfBirth] = useState('');
    const [userRole, setUserRole] = useState('');
    const [savingUser, setSavingUser] = useState(false);
    const [userActionError, setUserActionError] = useState('');
    const [isUsersOpen, setIsUsersOpen] = useState(section === 'users');
    const [userSearch, setUserSearch] = useState('');
    const [userRoleFilter, setUserRoleFilter] = useState('');

    // if the animal section is open then return don't run any of the code beneath
    useEffect(() => {
        if (section === 'animals') return

        let active = true
        setUsersLoading(true)
        setUsersError('')
        /**
         * 
         * @returns this loads the users from supabase
         */
        async function loadUsers() {
            try {
                const results = await AccountService.getAll()
                // if you are loading the tab then fetch users from the db
                if (active) setUsers(results)
            } catch (error) {
                // if you are not loading the tab then don't try to grab the users
                if (!active) return
                // set users to being empty and show the error message to the user
                setUsers([])
                setUsersError(
                    error instanceof Error ? error.message : 'Unable to load users from the database.',
                )
            } finally {
                // after everything is finished if the tab is being loaded then set setUsersLoading to false
                if (active) setUsersLoading(false)
            }
        }

        // need to have this when calling an async function from a useEffect
        void loadUsers()
        // set active to false
        return () => {
            active = false
        }
        // run useEffect each time the section is changed
    }, [section])

    /**
     * 
     * @param user the account type outlines what data each account holds
     * @summary this function sets the data in the useStates to the users' data when editing
     */
    function openUserEditor(user: Account) {
        setEditingUser(user)
        setUserFirstName(user.first_name)
        setUserLastName(user.last_name)
        setUserDateOfBirth(user.date_of_birth?.slice(0, 10) ?? '')
        setUserRole(user.roles.length === 1 ? user.roles[0] : '')
        setUserActionError('')
    }

    /**
     * @summary resets the editing states when the user closes the modal
     * @returns nothing if the users' data is still saving
     */
    function closeUserEditor() {
        if (savingUser) return
        setEditingUser(null)
        setUserFirstName('')
        setUserLastName('')
        setUserDateOfBirth('')
        setUserRole('')
        setUserActionError('')
    }

    // Save profile fields and replace the user's role with the single selected value.
    /**
     * 
     * @param event form submission event
     * @returns nothing if the user is not being edited
     * @summary this takes over the initial form submission function and sends requests to the database if
     *          something changed
     */
    async function handleUserSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!editingUser) return

        setSavingUser(true)
        setUserActionError('')

        // Normalize the dropdown value before persisting it in the roles table. ? it should already be lowercased
        const selectedRole = userRole.trim().toLowerCase()
        // the reason why the dob is null is because we can't grab that data from google login so the user has to provide it on their profile page
        const updatedProfile = {
            first_name: userFirstName.trim(),
            last_name: userLastName.trim(),
            date_of_birth: userDateOfBirth || null,
        }

        // Save profile fields separately so profile errors are distinct from role errors.
        try {
            // wait for this function to finish before continuing 
            await AccountService.updateProfile(editingUser.account_id, updatedProfile)

            // Keep other rows unchanged and replace the edited user's profile fields.
            setUsers((currentUsers) =>
                // Create an updated list by checking each user.
                currentUsers.map((currentUser) => {
                    // Return users that do not match the edited user's ID without changes.
                    if (currentUser.account_id !== editingUser.account_id) {
                        return currentUser
                    }

                    // Merge the saved profile fields into the matching user.
                    return { ...currentUser, ...updatedProfile }
                }),
            )
        } catch (error) {
            setUserActionError(
                error instanceof Error ? error.message : 'Unable to update user profile.',
            )
            setSavingUser(false)
            return
        }

        // Replace the role only after the profile update has succeeded.
        try {
            await AccountService.updateRole(editingUser.account_id, selectedRole)
        } catch (error) {
            const rolesError = error instanceof Error ? error.message : 'Unable to update user roles.'
            setUserActionError(`Profile details were saved, but roles could not be updated: ${rolesError}`)

            try {
                setUsers(await AccountService.getAll())
            } catch (refreshError) {
                const refreshMessage = refreshError instanceof Error
                    ? refreshError.message
                    : 'Unable to refresh the user list.'
                setUserActionError(
                    `Profile details were saved, but roles could not be updated: ${rolesError} ${refreshMessage}`,
                )
            }
            setSavingUser(false)
            return
        }
        // if no errors occured then save the users account with the new role 
        setUsers((currentUsers) => currentUsers.map((currentUser) =>
            currentUser.account_id === editingUser.account_id
                ? { ...currentUser, ...updatedProfile, roles: [selectedRole] }
                : currentUser,
        ))

        closeUserEditor()
        setSavingUser(false)
    }

    // ? Creation states for animal form inputs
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
        resetAnimalForm(); //clear old values
        setIsAnimalModalOpen(true);
    };

    //load in data from the animal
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

    //close the form
    const handleAnimalCloseModal = () => {
        resetAnimalForm();
        setIsAnimalModalOpen(false);
    }


    const handleAnimalSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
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
            }; //build data structure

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

    const animalSpeciesOptions = [...new Set(animals.map((animal) => animal.species).filter(Boolean))]
        .sort((left, right) => left.localeCompare(right));
    const animalStatusOptions = [...new Set(animals.map((animal) => animal.adoption_status).filter(Boolean))]
        .sort((left, right) => left.localeCompare(right));
    const userRoleOptions = [...new Set(users.flatMap((user) => user.roles))]
        .sort((left, right) => left.localeCompare(right));
    // Keep known role options and any existing role so the current assignment remains selectable.
    const userRoleEditOptions = [...new Set([
        ...assignableRoles,
        ...(editingUser?.roles ?? []),
    ])].sort((left, right) => left.localeCompare(right));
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
            getValue: (user) => user.roles.join(' '),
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
            {/* Makes the basic collapsable list header*/}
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
            
                {/* when uncollapsed display the list */}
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
            {/* Displays users and roles loaded from Supabase, with profile actions. */}
            <div className="admin-section">
                <div className="admin-section-header">
                    <button
                        type="button"
                        className="section-toggle"
                        onClick={() => setIsUsersOpen(prev => !prev)}
                        aria-expanded={isUsersOpen}
                    >
                        <span>{usersLoading ? 'Loading users...' : `Total Users: ${users.length}`}</span>
                        <span className="toggle-indicator">{isUsersOpen ? '^' : '>'}</span>
                    </button>
                </div>

                {/* when uncollapsed display the list */}
                {isUsersOpen && (
                    <div className="user-table">
                        <SearchAndFilter
                            searchTerm={userSearch}
                            searchLabel="Search users by name"
                            searchPlaceholder="Search user names"
                            onSearchChange={setUserSearch}
                            filters={userFilters}
                        />
                        {usersLoading && (
                            <p className="admin-list-empty" role="status">Loading users from the database...</p>
                        )}
                        {usersError && (
                            <p className="admin-list-empty" role="alert">{usersError}</p>
                        )}
                        {userActionError && !editingUser && (
                            <p className="admin-list-empty" role="alert">{userActionError}</p>
                        )}
                        {!usersLoading && !usersError && filteredUsers.length === 0 ? (
                            <p className="admin-list-empty">No users match your search and filters.</p>
                        ) : !usersLoading && !usersError && (
                            filteredUsers.map((user) => (
                                <div key={user.account_id} className="admin-row">
                                    <div className="admin-user-details">
                                        <span>
                                            {[user.first_name, user.last_name].filter(Boolean).join(' ') || 'Unnamed user'}
                                        </span>
                                        <span className="admin-user-roles">
                                            {user.roles.length > 0 ? user.roles.join(', ') : 'No roles assigned'}
                                        </span>
                                    </div>
                                    <div>
                                        <button type="button" onClick={() => openUserEditor(user)}>
                                            Edit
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
                                {/* input text box for animal name */}
                                <label htmlFor="animal-name">Name</label>
                                <input
                                    id="animal-name"
                                    type="text"
                                    placeholder="Name"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                />

                                {/* input dropdown for species */}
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

                                {/* input textbox for breed */}
                                <label htmlFor="animal-breed">Breed</label>
                                <input
                                    id="animal-breed"
                                    type="text"
                                    placeholder="Breed"
                                    value={breed}
                                    onChange={e => setBreed(e.target.value)}
                                />

                                {/* input date selector for date of birth */}
                                <label htmlFor="animal-date-of-birth">Date of Birth</label>
                                <input
                                    id="animal-date-of-birth"
                                    type="date"
                                    value={date_of_birth}
                                    onChange={e => setDOB(e.target.value)}
                                />

                                {/* input dropdown for sex */}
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

                                {/* input textbox for biography */}
                                <label htmlFor="animal-biography">Bio</label>
                                <textarea
                                    id="animal-biography"
                                    placeholder="Animal biography"
                                    value={biography}
                                    onChange={e => setBiography(e.target.value)}
                                />

                                {/* input dropdown for care level */}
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

                                {/* input textbox for care needs */}
                                <label htmlFor="animal-care-needs">Care Needs</label>
                                <textarea
                                    id="animal-care-needs"
                                    placeholder="Describe care needs"
                                    value={care_needs}
                                    onChange={e => setCareNeeds(e.target.value)}
                                />

                                {/* input dropdown for vaccinated */}
                                <label htmlFor="animal-vaccinated">Vaccinated</label>
                                <select
                                    id="animal-vaccinated"
                                    value={vaccinated ? "true" : "false"}
                                    onChange={e => setVaccinated(e.target.value === "true")}
                                >
                                    <option value="true">Yes</option>
                                    <option value="false">No</option>
                                </select>

                                {/* input dropdown for spayed_neutered */}
                                <label htmlFor="animal-spay-neuter">Spayed/Neutered</label>
                                <select
                                    id="animal-spay-neuter"
                                    value={spay_neuter ? "true" : "false"}
                                    onChange={e => setSpayNeuter(e.target.value === "true")}
                                >
                                    <option value="true">Yes</option>
                                    <option value="false">No</option>
                                </select>

                                {/* input dropdown for size */}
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

                                {/* builds buttons: submit to apply changes and cancel to close the editor */}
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
                                                {img.path.split('/').pop()} {/*remove the storage folder leaving only file name */}
                                            </span>

                                            {/* dropdown to update if existing is a primary image **!!CURRENTLY NOT WELL ENFORCED!!**  */}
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

                                            {/* button to remove an existing image */}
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

                                            
                                        </div>
                                    ))}

                                    {/* Newly selected files */}
                                    {imgFiles.length > 0 && (
                                        <>
                                            <div className="new-images-label">
                                                New Images (Pending Upload)
                                            </div>
                                            
                                            {/* for every image pending submission */}
                                            {imgFiles.map((img, index) => (
                                                <div className="image-entry" key={`${img.file.name}-${index}`}>

                                                    <span>{img.file.name}</span>

                                                    {/* input box to make alt text for the image */}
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

                                                    {/* selction button to make a submitted image primary
                                                    automatically removes primary status from existing images if necessary */}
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

                                                    {/* delete the pending image entry */}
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
                                    
                                    {/* file selector mechanism */}
                                    <input
                                        id="add-image-file"
                                        className="hidden-file-input"
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={(e) => {
                                            const selectedFiles = Array.from(e.target.files ?? []);
                                            // update pending images list with all selected files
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
                    
            {section !== 'animals' && editingUser && (
                <div className="modal-backdrop">
                    <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="edit-user-title">
                        <h2 id="edit-user-title">Editing User</h2>
                        {/* The form edits database profile fields and one role selection. */}
                        <form className="animal-form" onSubmit={(event) => void handleUserSubmit(event)}>
                            <label htmlFor="user-first-name">First name</label>
                            <input
                                id="user-first-name"
                                type="text"
                                value={userFirstName}
                                onChange={(event) => setUserFirstName(event.target.value)}
                                disabled={savingUser}
                                required
                            />
                            <label htmlFor="user-last-name">Last name</label>
                            <input
                                id="user-last-name"
                                type="text"
                                value={userLastName}
                                onChange={(event) => setUserLastName(event.target.value)}
                                disabled={savingUser}
                                required
                            />
                            <label htmlFor="user-date-of-birth">Date of birth</label>
                            <input
                                id="user-date-of-birth"
                                type="date"
                                value={userDateOfBirth}
                                onChange={(event) => setUserDateOfBirth(event.target.value)}
                                disabled={savingUser}
                            />
                            <label htmlFor="user-role">Role</label>
                            <select
                                id="user-role"
                                value={userRole}
                                onChange={(event) => setUserRole(event.target.value)}
                                disabled={savingUser}
                                required
                            >
                                <option value="" disabled>Select a role</option>
                                {userRoleEditOptions.map((role) => (
                                    <option key={role} value={role}>{role}</option>
                                ))}
                            </select>
                            {userActionError && (
                                <p className="admin-list-empty" role="alert">{userActionError}</p>
                            )}
                            <div className="modal-actions">
                                <button type="submit" disabled={savingUser}>
                                    {savingUser ? 'Saving...' : 'Update User'}
                                </button>
                                <button type="button" onClick={closeUserEditor} disabled={savingUser}>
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