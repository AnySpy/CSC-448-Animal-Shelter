// Authors: Dylan Lammert, Ethan Brown, and Gwyn Young.
import { useEffect, useState } from 'react'
import type { CalendarEvent } from './services/calendarEventService'
import { CalendarRegistrationService } from './services/calendarRegistrationService'
import './MyCalendarEvents.css'

/** @summary Formats an event's start and end times for the registered-events list. */
function formatEventRange(event: CalendarEvent): string {
	const start = new Date(event.start_time)
	const end = new Date(event.end_time)
	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
		return 'Event time unavailable'
	}

	const format = new Intl.DateTimeFormat(undefined, {
		month: 'long',
		day: 'numeric',
		year: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
	})
	return `${format.format(start)} – ${format.format(end)}`
}

/** @summary Shows the events the current account has registered for. */
function MyCalendarEvents({ accountId }: { accountId: string }) {
	const [events, setEvents] = useState<CalendarEvent[]>([])
	const [loading, setLoading] = useState(true)
	const [errorMessage, setErrorMessage] = useState('')

	// Load registrations only for the signed-in account displayed in this profile.
	useEffect(() => {
		let active = true

		/**
		 * @summary Fetches this account's registered calendar events.
		 */
		async function loadRegisteredEvents() {
			setLoading(true)
			setErrorMessage('')
			try {
				const registeredEvents = await CalendarRegistrationService.getRegisteredEvents(accountId)
				if (active) setEvents(registeredEvents)
			} catch (error) {
				if (!active) return
				setEvents([])
				setErrorMessage(
					error instanceof Error ? error.message : 'Unable to load your registered events.',
				)
			} finally {
				if (active) setLoading(false)
			}
		}

		void loadRegisteredEvents()
		return () => {
			active = false
		}
	}, [accountId])

	return (
		<section className="my-calendar-events" aria-label="Events you registered for">
			<h2>My registered events</h2>
			{loading && <p role="status">Loading your registered events...</p>}
			{errorMessage && <p className="my-calendar-events-error" role="alert">{errorMessage}</p>}
			{!loading && !errorMessage && events.length === 0 && (
				<p>You have not registered for any events yet.</p>
			)}
			{!loading && !errorMessage && events.length > 0 && (
				<div className="my-calendar-events-list">
					{events.map((event) => (
						<article className="my-calendar-event" key={event.event_id}>
							<div className="my-calendar-event-heading">
								<h3>{event.title || event.event_type}</h3>
								<span>{event.event_type}</span>
							</div>
							<p className="my-calendar-event-time">{formatEventRange(event)}</p>
							<p className="my-calendar-event-description">
								{event.description.trim() || 'No additional event details.'}
							</p>
						</article>
					))}
				</div>
			)}
		</section>
	)
}

export default MyCalendarEvents
