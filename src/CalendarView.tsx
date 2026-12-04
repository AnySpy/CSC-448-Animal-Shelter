// Authors: Dylan Lammert, Ethan Brown, and Gwyn Young.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import type { CalendarEvent } from './services/calendarEventService'
import { CalendarRegistrationService } from './services/calendarRegistrationService'
import './Calendar.css'

const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** @summary Converts a date into a stable local calendar-day key. */
function getLocalDateKey(date: Date): string {
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	return `${year}-${month}-${day}`
}

/** @summary Returns the local start and end of a calendar day. */
function getDayBounds(date: Date): { start: number; end: number } {
	const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
	const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
	return { start: start.getTime(), end: end.getTime() }
}

/** @summary Formats an event's start and end timestamps for its detail modal. */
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

/** @summary Displays database events on a navigable monthly calendar grid. */
function CalendarView({ events }: { events: CalendarEvent[] }) {
	const { userId, loading: authLoading } = useAuth()
	const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
	const eventDialogRef = useRef<HTMLDialogElement>(null)
	const [registrationStatus, setRegistrationStatus] = useState<
		'checking' | 'signed-out' | 'unregistered' | 'registered' | 'error'
	>('signed-out')
	const [registrationMessage, setRegistrationMessage] = useState('')
	const [registrationError, setRegistrationError] = useState('')
	const [registering, setRegistering] = useState(false)
	const [displayMonth, setDisplayMonth] = useState(() => {
		const today = new Date()
		return new Date(today.getFullYear(), today.getMonth(), 1)
	})
	const selectedEventId = selectedEvent?.event_id

	// Use a native modal dialog so Escape and focus handling work with the browser defaults.
	useEffect(() => {
		if (selectedEvent && eventDialogRef.current && !eventDialogRef.current.open) {
			eventDialogRef.current.showModal()
		}
	}, [selectedEvent])

	// Check the selected event's registration state for the currently signed-in account.
	useEffect(() => {
		let active = true
		setRegistrationMessage('')
		setRegistrationError('')

		if (selectedEventId === undefined) {
			setRegistrationStatus('signed-out')
			return () => {
				active = false
			}
		}
		if (authLoading) {
			setRegistrationStatus('checking')
			return () => {
				active = false
			}
		}
		if (!userId) {
			setRegistrationStatus('signed-out')
			return () => {
				active = false
			}
		}

		setRegistrationStatus('checking')
		void CalendarRegistrationService.isRegistered(selectedEventId, userId)
			.then((registered) => {
				if (active) setRegistrationStatus(registered ? 'registered' : 'unregistered')
			})
			.catch((error: unknown) => {
				if (!active) return
				setRegistrationError(
					error instanceof Error ? error.message : 'Unable to check event registration.',
				)
				setRegistrationStatus('error')
			})

		return () => {
			active = false
		}
	}, [authLoading, selectedEventId, userId])

	const monthStart = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), 1)
	const daysInMonth = new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 0).getDate()
	const gridDayCount = Math.ceil((monthStart.getDay() + daysInMonth) / 7) * 7
	const days = Array.from({ length: gridDayCount }, (_, index) =>
		new Date(displayMonth.getFullYear(), displayMonth.getMonth(), index - monthStart.getDay() + 1),
	)
	const todayKey = getLocalDateKey(new Date())
	const monthLabel = new Intl.DateTimeFormat('en-US', {
		month: 'long',
		year: 'numeric',
	}).format(displayMonth)

	// Include events that overlap each local day, including multi-day events.
	/** @summary Finds events that overlap the current local day. */
	function getEventsForDay(day: Date): CalendarEvent[] {
		const bounds = getDayBounds(day)
		return events.filter((event) => {
			const start = new Date(event.start_time).getTime()
			const end = new Date(event.end_time).getTime()
			return Number.isFinite(start) && Number.isFinite(end) && start < bounds.end && end > bounds.start
		})
	}

	/** @summary Formats an event's start time or indicates that it continues from an earlier day. */
	function formatEventTime(event: CalendarEvent, day: Date): string {
		const start = new Date(event.start_time)
		if (getLocalDateKey(start) !== getLocalDateKey(day)) return 'Continues'
		return start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
	}

	/** @summary Registers the signed-in account for the selected event. */
	async function handleRegister() {
		if (selectedEventId === undefined || !userId) return

		setRegistering(true)
		setRegistrationError('')
		setRegistrationMessage('')
		try {
			await CalendarRegistrationService.registerForEvent(selectedEventId, userId)
			setRegistrationStatus('registered')
			setRegistrationMessage('You are registered for this event.')
		} catch (error) {
			if (error instanceof Error && error.message === 'You are already registered for this event.') {
				setRegistrationStatus('registered')
				setRegistrationMessage(error.message)
				return
			}
			setRegistrationError(
				error instanceof Error ? error.message : 'Unable to register for this event.',
			)
		} finally {
			setRegistering(false)
		}
	}

	return (
		<>
		<section className="calendar-view" aria-label="Events calendar">
			<div className="calendar-view-header">
				<button
					type="button"
					className="calendar-month-nav"
					aria-label="Show previous month"
					onClick={() => setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1, 1))}
				>
					‹
				</button>
				<h3 aria-live="polite">{monthLabel}</h3>
				<button
					type="button"
					className="calendar-month-nav"
					aria-label="Show next month"
					onClick={() => setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 1))}
				>
					›
				</button>
			</div>
			<div className="calendar-grid" role="grid" aria-label={monthLabel}>
				{weekdayNames.map((weekday) => (
					<div className="calendar-weekday" role="columnheader" key={weekday}>
						{weekday}
					</div>
				))}
				{days.map((day) => {
					const dayKey = getLocalDateKey(day)
					const dayEvents = getEventsForDay(day)
					const outsideMonth = day.getMonth() !== displayMonth.getMonth()

					return (
						<div
							className={[
								'calendar-day',
								outsideMonth ? 'is-outside-month' : '',
								dayKey === todayKey ? 'is-today' : '',
							].filter(Boolean).join(' ')}
							role="gridcell"
							aria-label={`${day.toLocaleDateString()}, ${dayEvents.length} events`}
							key={dayKey}
						>
							<span className="calendar-day-number">{day.getDate()}</span>
							<div className="calendar-day-events">
								{dayEvents.slice(0, 3).map((event) => (
									<button
										type="button"
										className="calendar-event"
										key={event.event_id}
										aria-label={`View details for ${event.title || event.event_type}`}
										onClick={() => setSelectedEvent(event)}
									>
										<span className="calendar-event-time">{formatEventTime(event, day)}</span>
										<span className="calendar-event-type">{event.title || event.event_type}</span>
									</button>
								))}
								{dayEvents.length > 3 && (
									<span className="calendar-event-overflow">+{dayEvents.length - 3} more</span>
								)}
							</div>
						</div>
					)
				})}
			</div>
			{events.length === 0 && (
				<p className="calendar-empty-message">No events are scheduled yet.</p>
			)}
		</section>
		{selectedEvent && (
			<dialog
				className="calendar-event-dialog"
				ref={eventDialogRef}
				aria-labelledby="calendar-event-title"
				onClose={() => setSelectedEvent(null)}
				onClick={(event) => {
					if (event.target === event.currentTarget) event.currentTarget.close()
				}}
			>
				<div className="calendar-event-dialog-content">
					<button
						type="button"
						className="calendar-event-dialog-close"
						aria-label="Close event details"
						onClick={() => eventDialogRef.current?.close()}
					>
						×
					</button>
					<p className="calendar-event-dialog-type">{selectedEvent.event_type}</p>
					<h2 id="calendar-event-title">{selectedEvent.title || selectedEvent.event_type}</h2>
					<p className="calendar-event-dialog-time">{formatEventRange(selectedEvent)}</p>
					<p className="calendar-event-dialog-description">
						{selectedEvent.description.trim() || 'No additional event details.'}
					</p>
					<div className="calendar-registration">
						<h3>Event registration</h3>
						{registrationStatus === 'checking' && (
							<p role="status">Checking your registration...</p>
						)}
						{registrationStatus === 'signed-out' && !authLoading && (
							<p>
								<Link to="/login">Sign in</Link> to register for this event.
							</p>
						)}
						{registrationStatus === 'unregistered' && (
							<button
								type="button"
								className="calendar-cms-button"
								onClick={() => void handleRegister()}
								disabled={registering}
							>
								{registering ? 'Registering...' : 'Register for event'}
							</button>
						)}
						{registrationStatus === 'registered' && (
							<p role="status">You are registered for this event.</p>
						)}
						{registrationMessage && (
							<p role="status">{registrationMessage}</p>
						)}
						{registrationError && (
							<p className="calendar-registration-error" role="alert">
								{registrationError}
							</p>
						)}
					</div>
				</div>
			</dialog>
		)}
		</>
	)
}

export default CalendarView
