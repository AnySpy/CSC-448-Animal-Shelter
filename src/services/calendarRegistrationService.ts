// Authors: Dylan Lammert, Ethan Brown, and Gwyn Young.
import { supabase } from '../lib/supabase'
import type { CalendarEvent, CalendarEventId } from './calendarEventService'

const calendarEventFields = 'event_id,start_time,end_time,event_type,title,description'

/** @summary Checks whether an account is already registered for an event. */
async function isRegistered(eventId: CalendarEventId, accountId: string): Promise<boolean> {
	const { data, error } = await supabase
		.from('calendar_registration')
		.select('id')
		.eq('event_id', eventId)
		.eq('account_id', accountId)
		.limit(1)
		.maybeSingle()

	if (error) {
		throw new Error(`Unable to check event registration: ${error.message}`)
	}

	return data !== null
}

/** @summary Creates a registration for the signed-in account and event. */
async function registerForEvent(
	eventId: CalendarEventId,
	accountId: string,
): Promise<void> {
	const { error } = await supabase
		.from('calendar_registration')
		.insert({
			event_id: eventId,
			account_id: accountId,
		})

	if (error?.code === '23505') {
		throw new Error('You are already registered for this event.')
	}
	if (error) {
		throw new Error(`Unable to register for event: ${error.message}`)
	}
}

/** @summary Loads events registered by the specified account. */
async function getRegisteredEvents(accountId: string): Promise<CalendarEvent[]> {
	const { data: registrations, error: registrationError } = await supabase
		.from('calendar_registration')
		.select('event_id')
		.eq('account_id', accountId)

	if (registrationError) {
		throw new Error(`Unable to load your event registrations: ${registrationError.message}`)
	}

	const eventIds = [...new Set((registrations ?? []).map((registration) => registration.event_id))]
	if (eventIds.length === 0) return []

	const { data: events, error: eventError } = await supabase
		.from('calendar_event')
		.select(calendarEventFields)
		.in('event_id', eventIds)
		.order('start_time')

	if (eventError) {
		throw new Error(`Unable to load registered events: ${eventError.message}`)
	}

	return (events ?? []) as CalendarEvent[]
}

export const CalendarRegistrationService = {
	isRegistered,
	registerForEvent,
	getRegisteredEvents,
}
