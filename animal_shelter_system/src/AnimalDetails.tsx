import { useParams } from 'react-router-dom';
import { AnimalService } from './services/animalService';

function AnimalDetails() {
    const { id } = useParams();
    const animal = AnimalService.getById(Number(id));

    // TODO: Make this a proper placeholder/404
    if (!animal) {
        return <div>Animal not found</div>;
    }

    return (
        <div className="animal-profile">
            <h1>{animal.Name}</h1>
            <p>{animal.species} - {animal.breed}</p>
            <p>{animal.biography}</p>
        </div>
    );
}

export default AnimalDetails;