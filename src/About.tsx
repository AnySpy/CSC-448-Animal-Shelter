
/*
CSC 488 final project 

Gwyn Young
Dylan Lamert
Ethan Brown
*/


import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import CalendarView from './CalendarView'
import { CalendarEventService, type CalendarEvent } from './services/calendarEventService'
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

function About() {
	const { hash } = useLocation()
	const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([])
	const [calendarLoading, setCalendarLoading] = useState(true)
	const [calendarError, setCalendarError] = useState('')

	useEffect(() => {
		if (!hash) return
		document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
	}, [hash])

	// Load calendar entries from the same table used by the manager CMS.
	useEffect(() => {
		let active = true

		/**
		 * @summary Loads events for the public About page calendar.
		 */
		async function loadCalendarEvents() {
			setCalendarLoading(true)
			setCalendarError('')
			try {
				const events = await CalendarEventService.getAll()
				if (active) setCalendarEvents(events)
			} catch (error) {
				if (!active) return
				setCalendarEvents([])
				setCalendarError(
					error instanceof Error ? error.message : 'Unable to load calendar events.',
				)
			} finally {
				if (active) setCalendarLoading(false)
			}
		}

		void loadCalendarEvents()
		return () => {
			active = false
		}
	}, [])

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
					<p className="events-note">
						{calendarLoading
							? 'Loading events...'
							: `${calendarEvents.length} event${calendarEvents.length === 1 ? '' : 's'} scheduled`}
					</p>
				</div>
				{calendarError && (
					<p className="events-footnote" role="alert">{calendarError}</p>
				)}
				<div className="events-calendar">
					<CalendarView events={calendarEvents} />
				</div>
			</section>
		</div>
	)
}

export default About