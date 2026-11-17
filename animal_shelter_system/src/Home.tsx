
import { Link } from 'react-router-dom'

const featuredAnimals = [
	{
		name: 'Milo',
		type: 'Dog · 2 years old',
		description: 'A cheerful walking buddy who loves meeting new people.',
		image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=85',
		imageAlt: 'Golden retriever sitting outdoors',
	},
	{
		name: 'Juniper',
		type: 'Cat · 1 year old',
		description: 'A gentle companion who is happiest in a sunny window.',
		image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=85',
		imageAlt: 'Calico cat looking toward the camera',
	},
	{
		name: 'Scout',
		type: 'Dog · 4 years old',
		description: 'An easygoing friend ready to make himself at home.',
		image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=85',
		imageAlt: 'Two dogs relaxing together outdoors',
	},
	{
		name: 'Pepper',
		type: 'Cat · 3 years old',
		description: 'A playful explorer with a soft spot for cozy naps.',
		image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=85',
		imageAlt: 'Cat resting comfortably',
	},
]

function Home() {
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
					<source src="/volunteers.mp4" type="video/mp4" />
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
					{featuredAnimals.map((animal) => (
						<Link className="animal-item" key={animal.name} to="/">
							<div className="animal-photo">
								<img src={animal.image} alt={animal.imageAlt} loading="lazy" />
							</div>
							<div className="animal-details">
								<div className="animal-title-row">
									<h3>{animal.name}</h3>
									<span>{animal.type}</span>
								</div>
								<p>{animal.description}</p>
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