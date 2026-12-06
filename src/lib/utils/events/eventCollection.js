import { filterEvents } from './eventFilters.js';
import { searchEvents } from './eventSearch.js';
import { sortItems } from '../collections/sort.js';

/**
 * Comparer deux événements par date croissante.
 * Les événements sans date sont placés en tête, comme dans le gestionnaire.
 *
 * @param {import('../types.js').ManagedEvent} a
 * @param {import('../types.js').ManagedEvent} b
 * @returns {number}
 */
export function compareEventsByDateAsc(a, b) {
	if (!a.startDate) return b.startDate ? -1 : 0;
	if (!b.startDate) return 1;

	return a.startDate.localeCompare(b.startDate);
}

/**
 * Comparer deux événements par date décroissante.
 * Les événements sans date restent en tête.
 *
 * @param {import('../types.js').ManagedEvent} a
 * @param {import('../types.js').ManagedEvent} b
 * @returns {number}
 */
export function compareEventsByDateDesc(a, b) {
	if (!a.startDate) return b.startDate ? -1 : 0;
	if (!b.startDate) return 1;

	return b.startDate.localeCompare(a.startDate);
}

/**
 * Comparer deux événements par titre.
 *
 * @param {import('../types.js').ManagedEvent} a
 * @param {import('../types.js').ManagedEvent} b
 * @returns {number}
 */
export function compareEventsByTitle(a, b) {
	return a.title.localeCompare(b.title, 'fr', {
		sensitivity: 'base',
		numeric: true
	});
}

/**
 * Comparer deux événements par médiathèque.
 *
 * @param {import('../types.js').ManagedEvent} a
 * @param {import('../types.js').ManagedEvent} b
 * @param {(libraryId: number | null) => string} getLibraryName
 * @returns {number}
 */
export function compareEventsByLibrary(a, b, getLibraryName) {
	const nameA = getLibraryName(a.libraryId);
	const nameB = getLibraryName(b.libraryId);

	return nameA.localeCompare(nameB, 'fr', {
		sensitivity: 'base',
		numeric: true
	});
}

/**
 * Comparer deux événements par date de dernière modification.
 *
 * @param {import('../types.js').ManagedEvent} a
 * @param {import('../types.js').ManagedEvent} b
 * @returns {number}
 */
export function compareEventsByUpdatedAt(a, b) {
	return b.updatedAt.localeCompare(a.updatedAt);
}

/**
 * Trier les événements selon le critère choisi.
 *
 * @param {import('../types.js').ManagedEvent[]} events
 * @param {'date' | 'title' | 'library' | 'date-asc' | 'date-desc' | 'title-asc' | 'library-asc' | 'updated-desc'} [sortBy]
 * @param {(libraryId: number | null) => string} [getLibraryName]
 * @param {'asc' | 'desc'} [direction]
 * @returns {import('../types.js').ManagedEvent[]}
 */
export function sortEvents(events, sortBy = 'date', getLibraryName = () => '', direction = 'asc') {
	let comparator;

	switch (sortBy) {
		case 'date-asc':
			comparator = compareEventsByDateAsc;
			break;

		case 'date-desc':
			comparator = compareEventsByDateDesc;
			break;

		case 'title':
		case 'title-asc':
			comparator = compareEventsByTitle;
			break;

		case 'library':
		case 'library-asc':
			comparator = (
				/** @type {import('../types.js').ManagedEvent} */ a,
				/** @type {import('../types.js').ManagedEvent} */ b
			) => compareEventsByLibrary(a, b, getLibraryName);
			break;

		case 'updated-desc':
			comparator = compareEventsByUpdatedAt;
			break;

		case 'date':
		default:
			comparator = direction === 'desc' ? compareEventsByDateDesc : compareEventsByDateAsc;
			break;
	}

	if (direction === 'desc' && (sortBy === 'title' || sortBy === 'library')) {
		const baseComparator = comparator;
		comparator = (
			/** @type {import('../types.js').ManagedEvent} */ a,
			/** @type {import('../types.js').ManagedEvent} */ b
		) => baseComparator(b, a);
	}

	return sortItems(events, (a, b) => {
		const comparison = comparator(a, b);

		if (comparison !== 0) return comparison;

		return a.title.localeCompare(b.title, 'fr', {
			sensitivity: 'base'
		});
	});
}

/**
 * Obtenir les événements visibles après recherche, filtrage et tri.
 *
 * @param {import('../types.js').ManagedEvent[]} events
 * @param {Object} [options]
 * @param {string} [options.query]
 * @param {import('./eventFilters.js').EventFilters} [options.filters]
 * @param {'date' | 'title' | 'library' | 'date-asc' | 'date-desc' | 'title-asc' | 'library-asc' | 'updated-desc'} [options.sortBy]
 * @param {'asc' | 'desc'} [options.sortDirection]
 * @param {(libraryId: number | null) => string} [options.getLibraryName]
 * @returns {import('../types.js').ManagedEvent[]}
 */
export function getVisibleEvents(events, options = {}) {
	const {
		query = '',
		filters = {},
		sortBy = 'date',
		sortDirection = 'asc',
		getLibraryName = () => ''
	} = options;

	const searchedEvents = searchEvents(events, query);
	const filteredEvents = filterEvents(searchedEvents, filters);

	return sortEvents(filteredEvents, sortBy, getLibraryName, sortDirection);
}
