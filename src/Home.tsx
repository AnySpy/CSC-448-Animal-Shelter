
import { Link } from 'react-router-dom'
import { AnimalService } from './services/animalService'
import { useState, useEffect } from 'react';
import { type AnimalCard } from './types/animal';
import './Home.css'


function Home() {
	const [animals, setAnimals] = useState<AnimalCard[]>([]);
	useEffect(() => 
	{
		async function loadAnimals() {
			try{
				const results = await AnimalService.getAll();
				setAnimals(results);
			} catch(error) {
				console.error('Error loading animals: ', error)
			}
		}

		loadAnimals();
	})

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
					<a className="volunteer-cta" href="mailto:hello@harborhouse.org?subject=Volunteering%20at%20Harbor%20House">
						Ask about volunteering <span aria-hidden="true">↗</span>
					</a>
				</div>
			</section>

			<section className="adopt-section" aria-labelledby="adopt-title">
				<div className="adopt-heading">
					<div>
						<p className="eyebrow">A FEW FRIENDS TO MEET</p>
						<h2 id="adopt-title">Find your <em>someone.</em></h2>
					</div>
					<p>These sample profiles will be replaced with available animals from our shelter listings.</p>
				</div>
				<div className="animal-list">
					{animals.map((animal) => (
						<Link className="animal-item" key={animal.name} to={`/animals/${animal.animal_id}`}>
							<div className="animal-photo">
								<img src={animal.primary_image ||  './src/assets/dog_placeholder.jpg'} alt={'Image of an animal'} loading="lazy" />  {/*temp alt text */}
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