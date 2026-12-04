// Authors: Dylan Lammert, Ethan Brown, and Gwyn Young.
import { useEffect, useState, type SubmitEvent } from 'react'
import CalendarView from './CalendarView'
import {
	CalendarEventService,
	type CalendarEvent,
	type CalendarEventInput,
	type CalendarEventId,
} from './services/calendarEventService'

// Keep event categories aligned with the shelter's approved calendar types.
const eventTypeOptions = ['shift', 'adopter visit', 'volunteer opportunity', 'vet visit']

/** @summary Formats a database timestamp for a datetime-local input. */
function toLocalDateTimeInput(value: string): string {
	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return ''

	const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
	return localDate.toISOString().slice(0, 16)
}

/** @summary Formats an event's start and end timestamps for the manager list. */
function formatEventRange(event: CalendarEvent): string {
	const start = new Date(event.start_time)
	const end = new Date(event.end_time)
	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
		return 'Invalid event date'
	}

	const format = new Intl.DateTimeFormat(undefined, {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
	})
	return `${format.format(start)} – ${format.format(end)}`
}

/** @summary Provides staff and manager controls for calendar event management. */
function CalendarEventCMS() {
	const [events, setEvents] = useState<CalendarEvent[]>([])
	const [loading, setLoading] = useState(true)
	const [loadError, setLoadError] = useState('')
	const [actionError, setActionError] = useState('')
	const [showForm, setShowForm] = useState(false)
	const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null)
	const [title, setTitle] = useState('')
	const [description, setDescription] = useState('')
	const [eventType, setEventType] = useState('')
	const [startTime, setStartTime] = useState('')
	const [endTime, setEndTime] = useState('')
	const [saving, setSaving] = useState(false)
	const [deletingEventId, setDeletingEventId] = useState<CalendarEventId | null>(null)

	// Load the same database events displayed on the public About page.
	useEffect(() => {
		let active = true

		/**
		 * @summary Fetches the database events displayed in the CMS.
		 */
		async function loadEvents() {
			setLoading(true)
			setLoadError('')
			try {
				const results = await CalendarEventService.getAll()
				if (active) setEvents(results)
			} catch (error) {
				if (!active) return
				setEvents([])
				setLoadError(
					error instanceof Error ? error.message : 'Unable to load calendar events.',
				)
			} finally {
				if (active) setLoading(false)
			}
		}

		void loadEvents()
		return () => {
			active = false
		}
	}, [])

	/** @summary Clears the event editor and its form values. */
	function closeForm() {
		if (saving) return
		setShowForm(false)
		setEditingEvent(null)
		setTitle('')
		setDescription('')
		setEventType('')
		setStartTime('')
		setEndTime('')
		setActionError('')
	}

	/** @summary Opens a blank form for creating a calendar event. */
	function openCreateForm() {
		setEditingEvent(null)
		setTitle('')
		setDescription('')
		setEventType('')
		setStartTime('')
		setEndTime('')
		setActionError('')
		setShowForm(true)
	}

	/** @summary Loads an event's values into the editor. */
	function openEditForm(event: CalendarEvent) {
		setEditingEvent(event)
		setTitle(event.title)
		setDescription(event.description)
		setEventType(event.event_type)
		setStartTime(toLocalDateTimeInput(event.start_time))
		setEndTime(toLocalDateTimeInput(event.end_time))
		setActionError('')
		setShowForm(true)
	}

	/** @summary Validates and saves the event form to Supabase. */
	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault()

		const start = new Date(startTime)
		const end = new Date(endTime)
		if (
			!title.trim() ||
			!eventTypeOptions.includes(eventType) ||
			Number.isNaN(start.getTime()) ||
			Number.isNaN(end.getTime()) ||
			end <= start
		) {
			setActionError('Enter a title, event type, and a valid end time after the start time.')
			return
		}

		const eventInput: CalendarEventInput = {
			title: title.trim(),
			description: description.trim(),
			event_type: eventType.trim(),
			start_time: start.toISOString(),
			end_time: end.toISOString(),
		}

		setSaving(true)
		setActionError('')
		try {
			const savedEvent = editingEvent
				? await CalendarEventService.update(editingEvent.event_id, eventInput)
				: await CalendarEventService.create(eventInput)

			// Replace the saved row locally so the CMS and public calendar stay in sync.
			setEvents((currentEvents) =>
				[...currentEvents.filter((currentEvent) =>
					currentEvent.event_id !== savedEvent.event_id,
				), savedEvent].sort((left, right) =>
					new Date(left.start_time).getTime() - new Date(right.start_time).getTime(),
				),
			)
			setShowForm(false)
			setEditingEvent(null)
			setTitle('')
			setDescription('')
			setEventType('')
			setStartTime('')
			setEndTime('')
		} catch (error) {
			setActionError(
				error instanceof Error ? error.message : 'Unable to save the calendar event.',
			)
		} finally {
			setSaving(false)
		}
	}

	/** @summary Confirms and removes an event from Supabase and the CMS list. */
	async function handleDelete(event: CalendarEvent) {
		if (!window.confirm(`Delete the "${event.event_type}" event?`)) return

		setDeletingEventId(event.event_id)
		setActionError('')
		try {
			await CalendarEventService.delete(event.event_id)
			setEvents((currentEvents) =>
				currentEvents.filter((currentEvent) => currentEvent.event_id !== event.event_id),
			)
			if (editingEvent?.event_id === event.event_id) closeForm()
		} catch (error) {
			setActionError(
				error instanceof Error ? error.message : 'Unable to delete the calendar event.',
			)
		} finally {
			setDeletingEventId(null)
		}
	}

	const sortedEvents = [...events].sort((left, right) =>
		new Date(left.start_time).getTime() - new Date(right.start_time).getTime(),
	)

	return (
		<section className="calendar-cms" aria-label="Calendar CMS">
			<div className="calendar-cms-header">
				<h2>Calendar CMS</h2>
				<button
					type="button"
					className="calendar-cms-button"
					onClick={openCreateForm}
					disabled={loading || saving}
				>
					Add event
				</button>
			</div>

			{loading && <p className="calendar-cms-message" role="status">Loading calendar events...</p>}
			{loadError && <p className="calendar-cms-message has-error" role="alert">{loadError}</p>}
			{actionError && <p className="calendar-cms-message has-error" role="alert">{actionError}</p>}

			{showForm && (
				<form className="calendar-cms-form" onSubmit={handleSubmit}>
					<h3>{editingEvent ? 'Edit event' : 'Add event'}</h3>
					<label className="calendar-cms-field-wide">
						Title
						<input
							type="text"
							value={title}
							onChange={(event) => setTitle(event.target.value)}
							maxLength={150}
							required
							disabled={saving}
						/>
					</label>
					<label>
						Event type
						<select
							value={eventType}
							onChange={(event) => setEventType(event.target.value)}
							required
							disabled={saving}
						>
							<option value="" disabled>Select an event type</option>
							{eventTypeOptions.map((option) => (
								<option key={option} value={option}>{option}</option>
							))}
						</select>
					</label>
					<label className="calendar-cms-field-wide">
						Description
						<textarea
							value={description}
							onChange={(event) => setDescription(event.target.value)}
							rows={4}
							maxLength={2000}
							disabled={saving}
						/>
					</label>
					<label>
						Start
						<input
							type="datetime-local"
							value={startTime}
							onChange={(event) => setStartTime(event.target.value)}
							required
							disabled={saving}
						/>
					</label>
					<label>
						End
						<input
							type="datetime-local"
							value={endTime}
							onChange={(event) => setEndTime(event.target.value)}
							required
							disabled={saving}
						/>
					</label>
					<div className="calendar-cms-form-actions">
						<button className="calendar-cms-button" type="submit" disabled={saving}>
							{saving ? 'Saving...' : editingEvent ? 'Save changes' : 'Create event'}
						</button>
						<button type="button" onClick={closeForm} disabled={saving}>
							Cancel
						</button>
					</div>
				</form>
			)}

			{!loading && !loadError && (
				<>
					<CalendarView events={events} />
					<div className="calendar-cms-event-list">
						<h3>Events</h3>
						{sortedEvents.length === 0 ? (
							<p className="calendar-cms-message">There are no events to manage yet.</p>
						) : sortedEvents.map((event) => (
							<article className="calendar-cms-event" key={event.event_id}>
								<div>
									<h4>{event.title || event.event_type}</h4>
									<p className="calendar-cms-event-type">{event.event_type}</p>
									<p>{formatEventRange(event)}</p>
								</div>
								<div className="calendar-cms-event-actions">
									<button
										type="button"
										onClick={() => openEditForm(event)}
										disabled={saving || deletingEventId !== null}
									>
										Edit
									</button>
									<button
										type="button"
										onClick={() => void handleDelete(event)}
										disabled={saving || deletingEventId !== null}
									>
										{deletingEventId === event.event_id ? 'Deleting...' : 'Delete'}
									</button>
								</div>
							</article>
						))}
					</div>
				</>
			)}
		</section>
	)
}

export default CalendarEventCMS
