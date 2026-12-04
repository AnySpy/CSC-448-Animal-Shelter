/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { Link, useParams } from 'react-router-dom';
import { AnimalService } from './services/animalService';
import { useState, useEffect, type SubmitEvent } from 'react';
import {type Animal} from './types/animal'
import { useAuth } from './auth/AuthContext'
import { saveAdopterInfo, type AdopterInfoUpdate } from './services/adopterService'
import { createAdoptionApplication } from './services/adoptionApplicationService'
import { supabase } from './lib/supabase'

import './AnimalDetails.css'

const emptyAdopterInfo: AdopterInfoUpdate = {
    prefered_species: '',
    prefered_breed: '',
    current_address: '',
    pet_experience: '',
}

function AnimalDetails() {

    const { id } = useParams();
    const animalId = Number(id);
    const { userId } = useAuth();

    const [animal, setAnimal] = useState<Animal | null>(null);
    const [isApplicationOpen, setIsApplicationOpen] = useState(false);
    const [adopterInfo, setAdopterInfo] = useState<AdopterInfoUpdate>(emptyAdopterInfo);
    const [adopterInfoLoading, setAdopterInfoLoading] = useState(false);
    const [adopterInfoError, setAdopterInfoError] = useState('');
    const [applicationError, setApplicationError] = useState('');
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [submittingApplication, setSubmittingApplication] = useState(false);
    const [applicationSubmitted, setApplicationSubmitted] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);

    //on loading the details page get the data associated with an animal based on the id pased passed in the url
    useEffect(() => {
        async function loadAnimal() {
            try {
                const result = await AnimalService.getById(animalId);
                setAnimal(result);
            } catch (error) {
                console.error('Error loading animal: ', error);
            }
        }

        if (Number.isFinite(animalId)) {
            loadAnimal();
        }      
    }, [animalId]);

    useEffect(() => {
        if (!isApplicationOpen || !userId) return

        let active = true

        async function loadAdopterInfo() {
            setAdopterInfoLoading(true)
            setAdopterInfoError('')
            setApplicationError('')
            setShowConfirmation(false)

            try {
                const { data, error } = await supabase
                    .from('adopter_info')
                    .select('prefered_species,prefered_breed,current_address,pet_experience')
                    .eq('adopter_id', userId)
                    .maybeSingle()

                if (error) throw error

                if (active) {
                    setAdopterInfo({
                        prefered_species: data?.prefered_species ?? '',
                        prefered_breed: data?.prefered_breed ?? '',
                        current_address: data?.current_address ?? '',
                        pet_experience: data?.pet_experience ?? '',
                    })
                }
            } catch (error) {
                if (!active) return
                setAdopterInfoError(
                    error instanceof Error ? error.message : 'Unable to load adopter information.',
                )
            } finally {
                if (active) setAdopterInfoLoading(false)
            }
        }

        void loadAdopterInfo()

        return () => {
            active = false
        }
    }, [isApplicationOpen, userId])

    function openApplicationForm() {
        setApplicationSubmitted(false)
        setAdopterInfo(emptyAdopterInfo)
        setIsApplicationOpen(true)
    }

    function closeApplicationForm() {
        if (submittingApplication) return
        setIsApplicationOpen(false)
        setShowConfirmation(false)
        setApplicationError('')
    }

    function handleApplicationFormSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        setApplicationError('')
        setShowConfirmation(true)
    }

    async function confirmApplicationSubmission() {
        if (!animal || !userId) return

        setSubmittingApplication(true)
        setApplicationError('')

        try {
            await saveAdopterInfo(userId, adopterInfo)
        } catch (error) {
            setApplicationError(
                error instanceof Error
                    ? `Unable to save adopter information: ${error.message}`
                    : 'Unable to save adopter information.',
            )
            setSubmittingApplication(false)
            return
        }

        try {
            await createAdoptionApplication({
                adopter_id: userId,
                animal_id: animal.animal_id,
                status: 'submitted',
            })
            setApplicationSubmitted(true)
            setIsApplicationOpen(false)
            setShowConfirmation(false)
        } catch (error) {
            setApplicationError(
                error instanceof Error
                    ? `Your adopter information was saved, but the application could not be submitted: ${error.message}`
                    : 'Your adopter information was saved, but the application could not be submitted.',
            )
        } finally {
            setSubmittingApplication(false)
        }
    }

    //Holds functions relevant to managing favorites data
    const FavoriteService = {
        //check if signed
        //If animal not favorited add to favorites
        //else remove from favories
        async toggleFavorite(animal_id: number) {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) return;

            const { data, error } = await supabase
                .from('favorites')
                .select('favorite_id')
                .eq('account_id', user.id)
                .eq('animal_id', animal_id)
                .maybeSingle();

            if (error) throw error;

            if (data) {
                const { error } = await supabase
                    .from('favorites')
                    .delete()
                    .eq('favorite_id', data.favorite_id);

                if (error) throw error;
            }
            else {
                const { error } = await supabase
                    .from('favorites')
                    .insert({
                        account_id: user.id,
                        animal_id: animal_id
                    });

                if (error) throw error;
            }
            this.getIsFavorite(animalId)
        },

        //used to determine if animal is favorited
        async getIsFavorite(animal_id: number): Promise<boolean> {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) return false;

            const { data, error } = await supabase
                .from('favorites')
                .select('favorite_id')
                .eq('account_id', user.id)
                .eq('animal_id', animal_id)
                .maybeSingle();

            if (error) throw error;

            return data !== null; //if data is == null then no relevant entry was found in database
        }
    };

    //on first load of page check if favorite
    useEffect(() => {
        async function checkFavorite() {
            if(animal != null)
            {
                try {
                    const result = await FavoriteService.getIsFavorite(animal.animal_id); //try as animal may be null. 
                    setIsFavorite(result);
                }
                catch (error) {
                    console.error("Failed to check favorite:", error);
                }
            }
            
        }

        if (userId && animal) {
            checkFavorite();
        }
    }, [userId, animal]);

    if (!animal) {
        return (
            <section className='detail-page'>
                <div className='detail-container'>
                    <Link to='/' className='detail-back-link'>
                        Back to Shelter
                    </Link>
                    <div className='detail-not-found'>
                        <p className='eyebrow'>PROFILE NOT FOUND</p>
                        <h1>We couldn't find that animal.</h1>
                        <p>They may have already been adopted or the link may be outdated</p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className='detail-page'>
            <div className='detail-photo-frame'>
                <img
                    src={(animal.images[0]?.path) || '../src/assets/dog_placeholder.jpg'}
                    alt={`${animal.Name}, ${animal.breed}`}
                    
                />
            </div>

            <div className='detail-summary'>
                <p className='eyebrow'>
                    {animal.species} - {animal.adoption_status}
                </p>
                <h1>{animal.Name}</h1>
                <p className='detail-subtitle'>
                    {animal.breed} - {animal.size}
                </p>
                {userId ? (
                    <button
                        className="detail-adopt-button"
                        type="button"
                        onClick={openApplicationForm}
                    >
                        Apply to adopt
                    </button>
                ) : (
                    <Link className="detail-adopt-button" to="/login">
                        Sign in to apply
                    </Link>

                )}
                {applicationSubmitted && (
                    <p className="detail-application-success" role="status">
                        Your adoption application has been submitted.
                    </p>
                )}
                {applicationError && !isApplicationOpen && (
                    <p className="detail-application-error" role="alert">{applicationError}</p>
                )}
                
                {/* if user signed in render favorites button with functionality else recomend signing in */}
                {userId ? (
                <button
                    className={isFavorite ? "detail-favorite-button favorited" : "detail-favorite-button"}
                    type="button"
                    onClick={async () => {
                        try {
                            await FavoriteService.toggleFavorite(animal.animal_id);
                            setIsFavorite(prev => !prev);
                        }
                        catch (error) {
                            console.error("Failed to update favorite:", error);
                        }
                    }}
                >
                    ♥
                </button>
            ) : (
                <Link className="detail-favorite-button" to="/login">
                    Sign in to favorite
                </Link>
            )}

                <div className='detail-bio'>
                    <h2>About {animal.Name}</h2>
                    <p>{animal.biography}</p>
                </div>

                <div className='detail-care-box'>
                    <h3>Care & Support</h3>
                    <p>
                        <strong>Care Level:</strong> {animal.care_level}
                    </p>
                    <p>
                        <strong>Care Needs:</strong> {animal.care_needs}
                    </p>
                </div>
            </div>

            <div className='detail-specs-section'>
                <p className='eyebrow'>AT A GLANCE</p>
                <h2>Shelter & Health Details</h2>

                <dl className='detail-specs-grid'>
                    <div className="spec-item">
                        <dt>Species</dt>
                        <dd>{animal.species}</dd>
                    </div>
                    <div className="spec-item">
                        <dt>Breed</dt>
                        <dd>{animal.breed}</dd>
                    </div>
                    <div className="spec-item">
                        <dt>Sex</dt>
                        <dd>{animal.sex}</dd>
                    </div>
                    <div className="spec-item">
                        <dt>Size</dt>
                        <dd>{animal.size}</dd>
                    </div>
                    <div className="spec-item">
                        <dt>Date of Birth</dt>
                        <dd>{animal.date_of_birth}</dd>
                    </div>
                    <div className="spec-item">
                        <dt>Arrival Date</dt>
                        <dd>{animal.arrival_date}</dd>
                    </div>
                    <div className="spec-item">
                        <dt>Vaccinated</dt>
                        <dd>{animal.vaccinated ? 'Yes' : 'No'}</dd>
                    </div>
                    <div className="spec-item">
                        <dt>Spayed / Neutered</dt>
                        <dd>{animal.spay_neuter ? 'Yes' : 'No'}</dd>
                    </div>
                    <div className="spec-item">
                        <dt>Adoption Status</dt>
                        <dd>{animal.adoption_status}</dd>
                    </div>
                    <div className="spec-item">
                        <dt>Care Level</dt>
                        <dd>{animal.care_level}</dd>
                    </div>
                </dl>
            </div>

            {isApplicationOpen && (
                <div className="detail-application-backdrop">
                    <section
                        className="detail-application-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="detail-application-title"
                    >
                        <div className="detail-application-heading">
                            <h2 id="detail-application-title">
                                Adoption application for {animal.Name}
                            </h2>
                            <button
                                className="detail-application-close"
                                type="button"
                                aria-label="Close adoption application"
                                disabled={submittingApplication}
                                onClick={closeApplicationForm}
                            >
                                ×
                            </button>
                        </div>

                        {adopterInfoLoading && (
                            <p className="detail-application-message" role="status">
                                Loading your adopter information...
                            </p>
                        )}
                        {adopterInfoError && (
                            <p className="detail-application-message is-error" role="alert">
                                Unable to load your adopter information: {adopterInfoError}
                            </p>
                        )}
                        {applicationError && (
                            <p className="detail-application-message is-error" role="alert">
                                {applicationError}
                            </p>
                        )}

                        {!adopterInfoLoading && !adopterInfoError && !showConfirmation && (
                            <form
                                className="detail-application-form"
                                onSubmit={handleApplicationFormSubmit}
                            >
                                <label>
                                    Preferred species
                                    <input
                                        required
                                        value={adopterInfo.prefered_species}
                                        onChange={(event) => setAdopterInfo({
                                            ...adopterInfo,
                                            prefered_species: event.target.value,
                                        })}
                                    />
                                </label>
                                <label>
                                    Preferred breed
                                    <input
                                        required
                                        value={adopterInfo.prefered_breed}
                                        onChange={(event) => setAdopterInfo({
                                            ...adopterInfo,
                                            prefered_breed: event.target.value,
                                        })}
                                    />
                                </label>
                                <label className="detail-application-field-wide">
                                    Current address
                                    <input
                                        required
                                        autoComplete="street-address"
                                        value={adopterInfo.current_address}
                                        onChange={(event) => setAdopterInfo({
                                            ...adopterInfo,
                                            current_address: event.target.value,
                                        })}
                                    />
                                </label>
                                <label className="detail-application-field-wide">
                                    Pet experience
                                    <textarea
                                        required
                                        rows={4}
                                        value={adopterInfo.pet_experience}
                                        onChange={(event) => setAdopterInfo({
                                            ...adopterInfo,
                                            pet_experience: event.target.value,
                                        })}
                                    />
                                </label>
                                <div className="detail-application-actions detail-application-field-wide">
                                    <button type="submit">Review application</button>
                                    <button type="button" onClick={closeApplicationForm}>Cancel</button>
                                </div>
                            </form>
                        )}

                        {!adopterInfoLoading && !adopterInfoError && showConfirmation && (
                            <div className="detail-application-confirmation">
                                <p>
                                    Submit your application to adopt {animal.Name}? Your adopter
                                    information will be saved to your profile.
                                </p>
                                <dl>
                                    <div><dt>Preferred species</dt><dd>{adopterInfo.prefered_species}</dd></div>
                                    <div><dt>Preferred breed</dt><dd>{adopterInfo.prefered_breed}</dd></div>
                                    <div><dt>Current address</dt><dd>{adopterInfo.current_address}</dd></div>
                                    <div><dt>Pet experience</dt><dd>{adopterInfo.pet_experience}</dd></div>
                                </dl>
                                <div className="detail-application-actions">
                                    <button
                                        type="button"
                                        disabled={submittingApplication}
                                        onClick={() => void confirmApplicationSubmission()}
                                    >
                                        {submittingApplication ? 'Submitting...' : 'Confirm and submit'}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={submittingApplication}
                                        onClick={() => setShowConfirmation(false)}
                                    >
                                        Go back
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            )}
        </section>
    );
}

export default AnimalDetails;