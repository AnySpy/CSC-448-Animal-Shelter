
/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './About.css'

const volunteerOpportunities = [
	{
		name: 'Shelter support',
		description: 'Help prepare meals, refresh rooms, and keep the shelter welcoming.',
		time: 'Weekly · 2-hour shifts',
	},
	{
		name: 'Dog walking',
		description: 'Give our dogs a change of scenery, fresh air, and one-on-one time.',
		time: 'Tuesday–Sunday · daytime',
	},
	{
		name: 'Foster a pet',
		description: 'Offer a temporary home while an animal rests, grows, or waits for adoption.',
		time: 'Flexible · by arrangement',
	},
	{
		name: 'Community events',
		description: 'Help us welcome neighbors and share the work happening at Harbor House.',
		time: 'Monthly · event-based',
	},
]

const upcomingEvents = [
	{
		day: '21',
		weekday: 'SAT',
		name: 'Dog walking morning',
		time: '9:00–11:00 am',
		category: 'Animal care',
	},
	{
		day: '24',
		weekday: 'TUE',
		name: 'Shelter welcome shift',
		time: '1:00–3:00 pm',
		category: 'Shelter support',
	},
	{
		day: '28',
		weekday: 'SAT',
		name: 'Foster family orientation',
		time: '10:00–11:30 am',
		category: 'Training',
	},
	{
		day: '30',
		weekday: 'MON',
		name: 'Neighborhood supply drive',
		time: '12:00–3:00 pm',
		category: 'Community event',
	},
]

function About() {
	const { hash } = useLocation()

	useEffect(() => {
		if (!hash) return
		document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
	}, [hash])

	return (
		<div className="about-page">
			<section className="about-intro" id="visit" aria-labelledby="about-title">
				<img
					className="about-intro-image"
					src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=2000&q=85"
					alt="Two dogs enjoying time together outdoors"
				/>
				<div className="about-intro-shade" />
				<div className="about-intro-content">
					<p className="eyebrow">A COMMUNITY ANIMAL SHELTER</p>
					<h1 id="about-title">A little care<br />can change <em>everything.</em></h1>
					<p>Harbor House is a neighborhood shelter making room for second chances. We bring animals and people together with patience, practical care, and a lot of community.</p>
					<a className="about-action" href="mailto:hello@harborhouse.org?subject=Harbor%20House%20visit">Come say hello <span aria-hidden="true">↗</span></a>
				</div>
			</section>

			<section className="history-section" aria-labelledby="history-title">
				<div className="section-index">01 <span>—</span> A SHORT HISTORY</div>
				<div className="history-content">
					<h2 id="history-title">Rooted here.<br /><em>Growing together.</em></h2>
					<div>
						<p>Harbor House began in 2008 with a few neighbors making space for animals who needed a safe place to land. Since then, our small community shelter has grown through the care of volunteers, foster families, adopters, and local supporters.</p>
						<p>Our work is still personal: meet each animal where they are, give them time, and help them find a home that fits.</p>
						<span className="history-milestone"><strong>2008</strong> <span>Neighbors open Harbor House</span></span>
					</div>
				</div>
			</section>

			<section className="opportunities-section" id="volunteer" aria-labelledby="opportunities-title">
				<div className="opportunities-heading">
					<div>
						<p className="eyebrow">THERE'S A PLACE FOR YOU HERE</p>
						<h2 id="opportunities-title">Give a little.<br /><em>Make a big difference.</em></h2>
					</div>
					<p>Every helping hand makes shelter life better. Find a way to pitch in that works for you.</p>
				</div>
				<div className="opportunity-list">
					{volunteerOpportunities.map((opportunity, index) => (
						<article className="opportunity-item" key={opportunity.name}>
							<span className="opportunity-number">0{index + 1}</span>
							<div className="opportunity-copy">
								<h3>{opportunity.name}</h3>
								<p>{opportunity.description}</p>
							</div>
							<span className="opportunity-time">{opportunity.time}</span>
						</article>
					))}
				</div>
				<Link className="about-action about-action-dark" to="/volunteer-application">Apply to volunteer <span aria-hidden="true">↗</span></Link>
			</section>

			<section className="events-section" aria-labelledby="events-title">
				<div className="events-heading">
					<div>
						<p className="eyebrow">JOIN US SOON</p>
						<h2 id="events-title">Upcoming at<br /><em>Harbor House.</em></h2>
					</div>
					<p className="events-note">Sample opportunities and event dates</p>
				</div>
				<div className="events-calendar" aria-label="Sample volunteer and event calendar for November 2026">
					<div className="calendar-month">
						<span>VOLUNTEER CALENDAR</span>
						<strong>November 2026</strong>
					</div>
					<ol className="event-list">
						{upcomingEvents.map((event) => (
							<li className="event-item" key={event.day}>
								<div className="event-date"><span>{event.weekday}</span><strong>{event.day}</strong></div>
								<div className="event-details"><h3>{event.name}</h3><p>{event.time}</p></div>
								<span className="event-category">{event.category}</span>
							</li>
						))}
					</ol>
				</div>
				<p className="events-footnote">These are placeholder listings; dates and activities will be updated when our event calendar is connected.</p>
			</section>
		</div>
	)
}

export default About