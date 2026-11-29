import { Link, useParams } from 'react-router-dom';
import { AnimalService } from './services/animalService';
import { useState, useEffect } from 'react';
import {type Animal} from './types/animal'

import './AnimalDetails.css'

function AnimalDetails() {
    const { id } = useParams();
    const animalId = Number(id);

    const [animal, setAnimal] = useState<Animal | null>(null);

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
        </section>
    );
}

export default AnimalDetails;