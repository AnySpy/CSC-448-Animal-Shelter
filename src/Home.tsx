
/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/



import { Link } from 'react-router-dom'
import { AnimalService } from './services/animalService'
import { useState, useEffect } from 'react';
import { type AnimalCard } from './types/animal';
import {supabase} from "./lib/supabase";
import './Home.css'


function Home() {
	const [animals, setAnimals] = useState<AnimalCard[]>([]);
	const [userId, setUserId] = useState<string | null>(null);
	
	//on page load get all animal cards and filter only those that are available for adoption
	useEffect(() => 
	{
		async function loadAnimals() {
			try{
				const results = await AnimalService.getAllCards();
				setAnimals(results.filter(animalCard => animalCard.adoption_status == "available")); //we only want to show adoptable animals
			} catch(error) {
				console.error('Error loading animals: ', error)
			}
		}

		loadAnimals();
	}, []) //Loads all animals at

	//load the user id into a variable for quick acces later on initial page load
	useEffect(() => {
    async function loadUser() {
        const { data: { user }, error } = await supabase.auth.getUser();

        if (error) {
            console.error(error);
            return;
        }

        setUserId(user?.id ?? null);
    }

    loadUser();
}, []);

	//on initial page load 
	//if user signed in 
	//get all entries in favorites that have their id
	useEffect(() => {
			async function loadFavorites() {
				if(userId != null) //anonymous users have no favorites
				{
					try {
						const results = await getFavoriteAnimalIds(userId);
						setFavoriteIds(results);
					}
					catch (error) {
						console.error(error);
					}
				}
				
			}

			if (userId) {
				loadFavorites();
			}
			else {
				setFavoriteIds([]);
			}
			console.log(favoriteIds)
		}, [userId]);

	//search and filtering related variables
	const [searchString, setSearchString] = useState('');
	const [filtersOpen, setFiltersOpen] = useState(false); //wheter the filter config popup should render
	const [favoriteIds, setFavoriteIds] = useState<number[]>([]); 
	const [filters, setFilters] = useState({
		species: "any",
		breed: "any",
		gender: "any",
		size: "any", 
		min_age: "", 
		max_age: "",
		favorites_only: false
	}); //the config of filtering options
	
	const [filteredList, setFilteredList] = useState(animals) //initial == all animals, this gets modified when filters are applied
	
	//when animals gets loaded then load the filteredList copy
	useEffect(() => {
		setFilteredList(animals);
	}, [animals]);

	const breeds = [...new Set(animals.map(animal => animal.breed).filter(Boolean))]; //stores all the breeds of currendly available animals
	
	//the final search result after filtering and applying the search string
	const searchResults = filteredList.filter(animal =>
    	animal.name.toLowerCase().includes(searchString.toLowerCase())
	); 

	//loads all the ids of favorited animals to use in filtering
	async function getFavoriteAnimalIds(userId: string): Promise<number[]> {
		const { data, error } = await supabase
			.from('favorites')
			.select('animal_id')
			.eq('account_id', userId);

		if (error) throw error;
        console.log("query", data)
		return data.map(favorite => Number(favorite.animal_id));
	}

	//applies each filter conidition in the config to filteredList
	function applyFilters()
	{	
		const min = Number(filters.min_age);
		const max = Number(filters.max_age);

		//validation of age values
		if (filters.min_age !== "" && min < 0) {
			alert("Minimum age cannot be negative.");
			return;
		}

		if (filters.max_age !== "" && max < 0) {
			alert("Maximum age cannot be negative.");
			return;
		}

		if (filters.min_age !== "" && filters.max_age !== "" && min > max) {
			alert("Minimum age cannot be greater than maximum age.");
			return;
		}

		//for each filter type, if not default value, then apply the filter
		const result = animals.filter(animal => {
			if (filters.species !== "any" && animal.species !== filters.species) return false;
			if (filters.breed !== "any" && animal.breed !== filters.breed) return false;
			if (filters.gender !== "any" && animal.sex !== filters.gender) return false;
			if (filters.size !== "any" && animal.size !== filters.size) return false;
			if (filters.min_age !== "" && animal.age < min) return false;
			if (filters.max_age !== "" && animal.age > max) return false;
			
			if (filters.favorites_only)// if the filter is applied
				{
					if (!favoriteIds.includes(animal.animal_id)) return false;// if the animal id is not in the list of favorited animals reject the animal
				};

			return true;
		});

		setFilteredList(result);
		setFiltersOpen(false);
	}
	


	return (
		<>
			<section className="home-hero" aria-labelledby="home-title">
				<video
					className="hero-video"
					autoPlay
					muted
					loop
					playsInline
					preload="metadata"
					poster="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=2200&q=85"
					aria-hidden="true"
				>
					<source src={`${import.meta.env.BASE_URL}volunteers.mp4`} type="video/mp4" />
				</video>
				<div className="hero-shade" />
				<div className="hero-content">
					<h1 id="home-title">A safe place<br />to find your <em>someone.</em></h1>
					<p className="hero-copy">Good things happen when the right hearts find each other. We help make that first hello possible.</p>
					<div className="hero-actions">
						<Link className="button button-coral" to="/about#visit">meet your companion <span aria-hidden="true">↗</span></Link>
						<Link className="text-link text-link-light" to="/about">Our story <span aria-hidden="true">→</span></Link>
					</div>
				</div>
				<div className="hero-note"><span className="note-line" /> Here for every paw, since 2008</div>
			</section>

			<section className="volunteer-section" aria-labelledby="volunteer-title">
				<div className="volunteer-photo">
					<img
						src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85"
						alt="Two shelter dogs resting together outdoors"
					/>
				</div>
				<div className="volunteer-copy">
					<p className="eyebrow">MAKE A DIFFERENCE</p>
					<h2 id="volunteer-title">A little of your time means <em>a lot to them.</em></h2>
					<p>Join our volunteer crew to walk dogs, lend a hand at the shelter, or help an animal feel at home while they wait for their person.</p>
					<Link className="volunteer-cta" to="/about#volunteer">
						Learn more about volunteering <span aria-hidden="true">↗</span>
					</Link>
				</div>
			</section>

			<section className="adopt-section" aria-labelledby="adopt-title">
				<div className="adopt-heading">
					<div>
						<p className="eyebrow">A FEW FRIENDS TO MEET</p>
						<h2 id="adopt-title">Find your <em>someone.</em></h2>
					</div>

					<div className="animal-search">
        				<input
            				type="text"
            				placeholder="Search"
							value= {searchString}
							onChange={(e) => setSearchString(e.target.value)}
            				aria-label="Search"
        				/>

        				<button type="button"  onClick={() => setFiltersOpen(true)}>Filters</button>
   					</div>


				</div>
				
				{/*pop up for managing filters*/}
				{filtersOpen && (
					<div className="filter-popup">
						<div className="filter-content">
							<h3>Find your perfect match</h3>
							
							{/* checkbox */}
							<div className="filter-group">
								
								<label className="favorites-filter">
									<input
										type="checkbox"
										checked={filters.favorites_only}
										onChange={(e) => setFilters({
											...filters,
											favorites_only: e.target.checked
										})}
									/>
									Show Favorites Only
								</label>
							</div>	

							{/* species drop down */}
							<div className="filter-group">
								<label htmlFor="species">Species</label>
								<select
									id="species"
									value={filters.species}
									onChange={(e) =>setFilters({...filters, species: e.target.value})}
								>
									<option value="any">All animals</option>
									<option value="dog">Dogs</option>
									<option value="cat">Cats</option>
								</select>
							</div>

							{/* uses the list of available breeds to offer a drop down to select desired breeds */}
							<div className="filter-group">
								<label htmlFor="breed">Breed</label>
								<select
									id="breed"
									value={filters.breed}
									onChange={(e) =>setFilters({...filters, breed: e.target.value})}
								>
									<option value="any">Any</option>
									{breeds.map(breed => (
										<option key={breed} value={breed}>
											{breed}
										</option>
									))}
								</select>
							</div>

							{/* drop down to filter by gender */}
							<div className="filter-group">
								<label htmlFor="gender">Gender</label>
								<select 
									id="gender"
									value={filters.gender}
									onChange={(e) =>setFilters({...filters, gender: e.target.value})}
								>
									<option value="any">Any</option>
									<option value="male">Male</option>
									<option value="female">Female</option>
								</select>
							</div>

							{/* drop down to filter by size */}
							<div className="filter-group">
								<label htmlFor="size">Size</label>
								<select 
									id="size"
									value={filters.size}
									onChange={(e) =>setFilters({...filters, size: e.target.value})}
								>
									<option value="any">Any size</option>
									<option value="small">Small</option>
									<option value="medium">Medium</option>
									<option value="large">Large</option>
								</select>
							</div>

						{/* two text boxes to mark age range */}
						<div className="filter-group">
							<label>Age range (years)</label>

							<div className="age-range">
								<input
									type="number"
									min= '0'
									placeholder="Minimum"
									value={filters.min_age}
									onChange={e => setFilters(prev => ({
										...prev,
										min_age: e.target.value
									}))}
								/><span> to </span>
								<input
									type="number"
									min= '0'
									placeholder="Maximum"
									value={filters.max_age}
									onChange={e => setFilters(prev => ({
										...prev,
										max_age: e.target.value
									}))}
								/>
							</div>
						</div>

							{/* Builds buttons to: Apply, reset to default values, or  close the filtering menu*/}
							<div className="filter-actions">
								<button className="filter-clear" onClick={() => setFiltersOpen(false)}>Close</button>
								<button className="filter-clear" onClick = {() =>  {setFilters({
										species: "any",
										breed: "any",
										gender: "any",
										size: "any",
										min_age: "",
										max_age: "",
										favorites_only: false
									});

									setFilteredList(animals);
									setFiltersOpen(false);
								}}>reset</button>
								<button className="filter-apply" onClick={() => applyFilters()}>Apply filters</button>
							</div>

							
						</div>
					</div>
				)}

			
				<div className="animal-list">
					{searchResults.map((animal) => (
						<Link className="animal-item" key={animal.name} to={`/animals/${animal.animal_id}`}>
							<div className="animal-photo">
								<img src={animal.primary_image ||  './src/assets/dog_placeholder.jpg'} alt={'Image of an animal'} loading="lazy" />  {/*If a intended image exists use it otherwise use defualt iamage*/}
							</div>
							<div className="animal-details">
								<div className="animal-title-row">
									<h3>{animal.name}</h3>
									<span>{animal.breed}</span>
								</div>
								<p>{animal.biography}</p>
							</div>
						</Link>
					))}
				</div>
				<a className="adopt-cta" href="mailto:hello@harborhouse.org?subject=Adoption%20question">
					Ask us about adoption <span aria-hidden="true">↗</span>
				</a>
			</section>

			<section className="visit-band" aria-label="Visit the shelter">
				<div>
					<p className="eyebrow">YOUR NEXT CHAPTER COULD START HERE</p>
					<h2>There’s room for one more.</h2>
				</div>
				<Link className="button button-dark" to="/about#visit">Find your way here <span aria-hidden="true">↗</span></Link>
			</section>
		</>
	)
}

export default Home