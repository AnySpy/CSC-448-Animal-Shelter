// Authors: Dylan Lammert, Ethan Brown, and Gwyn Young.
import { supabase } from '../lib/supabase'

export type CalendarEventId = number | string

export interface CalendarEvent {
	event_id: CalendarEventId
	start_time: string
	end_time: string
	event_type: string
	title: string
	description: string
}

export type CalendarEventInput = Pick<
	CalendarEvent,
	'start_time' | 'end_time' | 'event_type' | 'title' | 'description'
>

const calendarEventFields = 'event_id,start_time,end_time,event_type,title,description'

export const CalendarEventService = {
	/** @summary Loads calendar events ordered by their start time. */
	async getAll(): Promise<CalendarEvent[]> {
		const { data, error } = await supabase
			.from('calendar_event')
			.select(calendarEventFields)
			.order('start_time')

		if (error) {
			throw new Error(`Unable to load calendar events: ${error.message}`)
		}

		return (data ?? []) as CalendarEvent[]
	},

	/** @summary Creates an event and returns the saved database row. */
	async create(event: CalendarEventInput): Promise<CalendarEvent> {
		const { data, error } = await supabase
			.from('calendar_event')
			.insert(event)
			.select(calendarEventFields)
			.single()

		if (error) {
			throw new Error(`Unable to create calendar event: ${error.message}`)
		}

		return data as CalendarEvent
	},

	/** @summary Updates an event and returns the saved database row. */
	async update(eventId: CalendarEventId, event: CalendarEventInput): Promise<CalendarEvent> {
		const { data, error } = await supabase
			.from('calendar_event')
			.update(event)
			.eq('event_id', eventId)
			.select(calendarEventFields)
			.single()

		if (error) {
			throw new Error(`Unable to update calendar event: ${error.message}`)
		}

		return data as CalendarEvent
	},

	/** @summary Deletes an event by its database identifier. */
	async delete(eventId: CalendarEventId): Promise<void> {
		const { data, error } = await supabase
			.from('calendar_event')
			.delete()
			.eq('event_id', eventId)
			.select('event_id')
			.maybeSingle()

		if (error) {
			throw new Error(`Unable to delete calendar event: ${error.message}`)
		}
		if (!data) {
			throw new Error('No matching calendar event was deleted.')
		}
	},
}
