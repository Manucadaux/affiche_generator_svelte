import { migrateLegacyDocument } from './documentMigration.js';
import { migrateDocumentsToIndexedDB } from './documentStorageMigration.js';

import { generateId } from '../factories.js';
import { defaultStyles, defaultEventOptions } from '#lib/data/options.js';

/**
 * Lit et vérifie les anciens documents stockés dans localStorage.
 * @returns {{ valid: boolean, documents: import('../types.js').AppDocument[] }}
 */
function readLegacyDocuments() {
	const rawDocuments = localStorage.getItem('documents');

	if (rawDocuments === null) {
		return { valid: true, documents: [] };
	}

	try {
		const documents = JSON.parse(rawDocuments);

		const isValid =
			Array.isArray(documents) &&
			documents.every(
				(document) =>
					document !== null && typeof document === 'object' && typeof document.id === 'string'
			);

		if (!isValid) {
			return { valid: false, documents: [] };
		}

		return { valid: true, documents };
	} catch (error) {
		console.error(
			'Impossible de lire les anciens documents. Les données originales sont conservées.',
			error
		);

		return { valid: false, documents: [] };
	}
}

/**
 * Initialise le stockage des documents.
 * Exécute les migrations dans le bon ordre.
 * @returns {Promise<void>}
 */
export async function initializeDocuments() {
	const legacyStorage = readLegacyDocuments();

	if (legacyStorage.valid) {
		const legacyDocuments = {
			current: legacyStorage.documents
		};

		migrateLegacyDocument({
			documents: legacyDocuments,
			generateId,
			defaultStyles,
			defaultEvent: defaultEventOptions
		});
	} else {
		console.error(
			'La migration des anciens documents est ignorée car les données sont invalides. Les données originales sont conservées dans localStorage.'
		);
	}

	await migrateDocumentsToIndexedDB();
}
