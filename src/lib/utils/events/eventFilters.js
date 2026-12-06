import { filterItems } from '../collections/filter.js';

/**
 * @typedef {Object} EventFilters
 * @property {number[]} [libraryIds]
 * @property {import('../types.js').EventSection[]} [sections]
 * @property {string[]} [genres]
 * @property {string[]} [actionTypes]
 * @property {number | null} [month]
 * @property {number | null} [year]
 * @property {boolean | null} [inscription]
 * @property {boolean} [incomplete]
 */

/**
 * Déterminer si un événement est incomplet.
 * On conserve ici les critères actuellement utilisés par le gestionnaire.
 *
 * @param {import('../types.js').ManagedEvent} event
 * @returns {boolean}
 */
export function isEventIncomplete(event) {
	return !(
		event.title.trim() &&
		event.libraryId !== null &&
		event.startDate &&
		event.section &&
		event.description.trim()
	);
}

/**
 * Filtrer les événements selon plusieurs critères indépendants.
 *
 * @param {import('../types.js').ManagedEvent[]} events
 * @param {EventFilters} [filters]
 * @returns {import('../types.js').ManagedEvent[]}
 */
export function filterEvents(events, filters = {}) {
	const {
		libraryIds = [],
		sections = [],
		genres = [],
		actionTypes = [],
		month = null,
		year = null,
		inscription = null,
		incomplete = false
	} = filters;

	/** @type {Array<(event: import('../types.js').ManagedEvent) => boolean>} */
	const predicates = [];

	if (libraryIds.length > 0) {
		predicates.push((event) => event.libraryId !== null && libraryIds.includes(event.libraryId));
	}

	if (sections.length > 0) {
		predicates.push((event) => event.section !== null && sections.includes(event.section));
	}

	if (genres.length > 0) {
		const normalizedGenres = genres.map((genre) => genre.trim().toLocaleLowerCase('fr'));

		predicates.push((event) =>
			normalizedGenres.includes(event.genre.trim().toLocaleLowerCase('fr'))
		);
	}

	if (actionTypes.length > 0) {
		const normalizedActionTypes = actionTypes.map((type) => type.trim().toLocaleLowerCase('fr'));

		predicates.push((event) =>
			normalizedActionTypes.includes(event.actionType.trim().toLocaleLowerCase('fr'))
		);
	}

	if (month !== null) {
		const targetMonth = String(month).padStart(2, '0');

		predicates.push((event) => event.startDate?.slice(5, 7) === targetMonth);
	}

	if (year !== null) {
		const targetYear = String(year);

		predicates.push((event) => event.startDate?.slice(0, 4) === targetYear);
	}

	if (inscription !== null) {
		predicates.push((event) => event.inscription === inscription);
	}

	if (incomplete) {
		predicates.push(isEventIncomplete);
	}

	return filterItems(events, predicates);
}
