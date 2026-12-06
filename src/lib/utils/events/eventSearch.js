import { searchItems } from '../collections/search.js';

/**
 * Construire le texte utilisé pour rechercher un événement.
 *
 * @param {import('../types.js').ManagedEvent} event
 * @returns {string}
 */
export function getEventSearchText(event) {
	return [
		event.title,
		event.description,
		event.location,
		event.genre,
		event.highlight,
		event.providers,
		event.partner,
		event.actionType
	]
		.filter(Boolean)
		.join(' ');
}

/**
 * Rechercher dans une collection d'événements.
 *
 * @param {import('../types.js').ManagedEvent[]} events
 * @param {string} query
 * @returns {import('../types.js').ManagedEvent[]}
 */
export function searchEvents(events, query) {
	return searchItems(events, query, getEventSearchText);
}
