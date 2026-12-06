<script>
	import { onMount } from 'svelte';

	import { useLocalStorage } from '#lib/utils/useLocalStorage.svelte.js';
	import {
		addEvent,
		getAllEvents,
		updateEvent,
		deleteEvent
	} from '#lib/utils/events/eventStorage.js';
	import { subscribeToEventChanges } from '#lib/utils/events/eventSync.js';
	import { applyTheme } from '#lib/utils/theme/applyTheme.svelte.js';
	import { createManagedEvent } from '#lib/utils/events/eventFactory.js';
	import { copyEventsToClipboard } from '#lib/utils/events/eventClipboard.js';
	import { getVisibleEvents } from '#lib/utils/events/eventCollection.js';
	import { optionsLibrary } from '#lib/data/options.js';

	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import AppFooter from '#lib/components/layout/AppFooter.svelte';
	import EmptyEvents from '#lib/components/events/EmptyEvents.svelte';
	import EventsToolbar from '#lib/components/events/EventsToolbar.svelte';
	import EventsFilters from '#lib/components/events/EventsFilters.svelte';
	import EventsList from '#lib/components/events/EventsList.svelte';
	import NewEventModal from '#lib/components/events/NewEventModal.svelte';
	import EventsSelectionToolbar from '#lib/components/events/EventsSelectionToolbar.svelte';
	import Toast from '#lib/components/ui/Toast.svelte';

	const selectedTheme = useLocalStorage('selectedTheme', 'system');

	applyTheme(selectedTheme);

	const activeLibraryId = useLocalStorage(
		'newDocumentLibraryId',
		/** @type {number | null} */ (null)
	);

	/** @type {import('#lib/utils/types.js').ManagedEvent[]} */
	let events = $state([]);

	let isInitialized = $state(false);
	let initializationError = $state('');
	let showCreateModal = $state(false);
	let showBulkEditModal = $state(false);
	let filtersOpen = $state(false);

	/** @type {import('#lib/utils/types.js').ManagedEvent | null} */
	let editingEvent = $state(null);

	/** @type {string[]} */
	let selectedEventIds = $state([]);

	let bulkSection = $state('__unchanged__');
	let bulkHighlight = $state('');

	let searchQuery = $state('');
	let selectedLibraryId = $state('all');
	let selectedSection = $state('all');
	let selectedMonth = $state('all');
	let selectedYear = $state('all');
	let selectedInscription = $state('all');
	let selectedGenre = $state('all');
	let selectedActionType = $state('all');
	let showIncompleteOnly = $state(false);

	let selectedSortBy = $state('date');
	let selectedSortDirection = $state('asc');

	let toastMessage = $state('');
	let saveErrorMessage = $state('');

	/** @type {'success' | 'error'} */
	let toastType = $state('success');

	/**
	 * Recharge la liste des événements depuis IndexedDB.
	 * @returns {Promise<void>}
	 */
	async function refreshEvents() {
		events = await getAllEvents();
	}

	function handleOpenCreate() {
		editingEvent = null;
		saveErrorMessage = '';
		showCreateModal = true;
	}

	/**
	 * @param {import('#lib/utils/types.js').ManagedEvent} event
	 */
	function handleOpenEdit(event) {
		editingEvent = event;
		saveErrorMessage = '';
		showCreateModal = true;
	}

	/**
	 * Réinitialise les filtres et les tris.
	 * La recherche textuelle est volontairement conservée.
	 */
	function handleResetFilters() {
		selectedLibraryId = 'all';
		selectedSection = 'all';
		selectedMonth = 'all';
		selectedYear = 'all';
		selectedInscription = 'all';
		selectedGenre = 'all';
		selectedActionType = 'all';
		showIncompleteOnly = false;
		selectedSortBy = 'date';
		selectedSortDirection = 'asc';
	}

	/**
	 * Enregistre un nouvel événement ou les modifications d'un événement existant.
	 * @param {Omit<import('#lib/utils/types.js').ManagedEvent, 'id' | 'createdAt' | 'updatedAt'>} eventData
	 */
	async function handleSaveEvent(eventData) {
		try {
			if (editingEvent) {
				const updatedEvent = {
					...editingEvent,
					...eventData,
					updatedAt: new Date().toISOString()
				};

				const wasUpdated = await updateEvent(updatedEvent);

				if (!wasUpdated) {
					throw new Error("L'événement n'existe plus et n'a pas pu être modifié.");
				}
			} else {
				const newEvent = createManagedEvent(eventData);
				await addEvent(newEvent);
			}

			showCreateModal = false;
			editingEvent = null;
			saveErrorMessage = '';

			try {
				await refreshEvents();
			} catch (refreshError) {
				console.error(
					'Événement enregistré, mais impossible de rafraîchir la liste :',
					refreshError
				);
			}
		} catch (error) {
			console.error("Erreur lors de l'enregistrement de l'événement :", error);
			saveErrorMessage = "Impossible d'enregistrer l'événement. Réessaie.";
		}
	}

	/**
	 * Sélectionne tous les événements affichés.
	 */
	function handleSelectAll() {
		const visibleIds = visibleEvents.map((event) => event.id);
		selectedEventIds = [...new Set([...selectedEventIds, ...visibleIds])];
	}

	/**
	 * Vide entièrement la sélection.
	 */
	function handleDeselectAll() {
		selectedEventIds = [];
	}

	/**
	 * Ouvre la fenêtre de modification groupée.
	 */
	function handleOpenBulkEdit() {
		bulkSection = '__unchanged__';
		bulkHighlight = '';
		showBulkEditModal = true;
	}

	/**
	 * Applique les modifications aux événements sélectionnés.
	 */
	async function handleBulkEdit() {
		try {
			const selectedEvents = events.filter((event) => selectedEventIds.includes(event.id));

			if (selectedEvents.length === 0) {
				throw new Error('Aucun événement sélectionné.');
			}

			for (const event of selectedEvents) {
				// Récupère une version sans proxy Svelte.
				const plainEvent = $state.snapshot(event);

				const updatedEvent = {
					...plainEvent,
					...(bulkSection !== '__unchanged__' && {
						section: /** @type {import('#lib/utils/types.js').EventSection | null} */ (
							bulkSection === '__clear__' ? null : bulkSection
						)
					}),
					...(bulkHighlight.trim() && {
						highlight: bulkHighlight.trim()
					}),
					updatedAt: new Date().toISOString()
				};

				const wasUpdated = await updateEvent(updatedEvent);

				if (!wasUpdated) {
					throw new Error(`Impossible de modifier l'événement "${event.title}".`);
				}
			}

			await refreshEvents();

			showBulkEditModal = false;
		} catch (error) {
			console.error('Erreur lors de la modification groupée :', error);
		}
	}

	/**
	 * Duplique chaque événement sélectionné.
	 */
	async function handleDuplicateSelected() {
		try {
			const selectedEvents = events.filter((event) => selectedEventIds.includes(event.id));

			if (selectedEvents.length === 0) return;

			/** @type {string[]} */
			const duplicatedIds = [];

			for (const event of selectedEvents) {
				// Récupère une version sans proxy Svelte.
				const plainEvent = $state.snapshot(event);

				// Retire les informations qui doivent être régénérées.
				const eventData = Object.fromEntries(
					Object.entries(plainEvent).filter(
						([key]) => !['id', 'createdAt', 'updatedAt'].includes(key)
					)
				);

				const duplicatedEvent = createManagedEvent(eventData);

				await addEvent(duplicatedEvent);

				duplicatedIds.push(duplicatedEvent.id);
			}

			await refreshEvents();

			// Sélectionne les nouvelles copies.
			selectedEventIds = duplicatedIds;
		} catch (error) {
			console.error('Erreur lors de la duplication des événements :', error);
		}
	}

	/**
	 * Copie tous les événements sélectionnés dans l'ordre du tri actuel.
	 */
	async function handleCopySelected() {
		const selectedEvents = getVisibleEvents(events, {
			sortBy:
				/** @type {'date' | 'title' | 'library' | 'date-asc' | 'date-desc' | 'title-asc' | 'library-asc' | 'updated-desc'} */ (
					selectedSortBy
				),
			sortDirection: /** @type {'asc' | 'desc'} */ (selectedSortDirection),
			getLibraryName
		}).filter((event) => selectedEventIds.includes(event.id));

		if (selectedEvents.length === 0) return;

		try {
			await copyEventsToClipboard(selectedEvents);

			toastType = 'success';
			toastMessage = `${selectedEvents.length} événement${selectedEvents.length > 1 ? 's' : ''} copié${selectedEvents.length > 1 ? 's' : ''}`;
		} catch (error) {
			console.error('Impossible de copier les événements :', error);

			toastType = 'error';
			toastMessage = 'Impossible de copier les textes';
		}
	}

	/**
	 * Supprime les événements sélectionnés après confirmation.
	 */
	async function handleDeleteSelected() {
		const selectedEvents = events.filter((event) => selectedEventIds.includes(event.id));

		if (selectedEvents.length === 0) return;

		const confirmed = window.confirm(
			`Supprimer les ${selectedEvents.length} événement${selectedEvents.length > 1 ? 's' : ''} sélectionné${selectedEvents.length > 1 ? 's' : ''} ? Cette action est définitive.`
		);

		if (!confirmed) return;

		try {
			for (const event of selectedEvents) {
				await deleteEvent(event.id);
			}

			selectedEventIds = [];
			await refreshEvents();
		} catch (error) {
			console.error('Erreur lors de la suppression des événements :', error);
		}
	}

	let genreOptions = $derived(
		[...new Set(events.map((event) => event.genre.trim()).filter(Boolean))].sort()
	);

	let actionTypeOptions = $derived(
		[...new Set(events.map((event) => event.actionType.trim()).filter(Boolean))].sort()
	);

	/**
	 * Récupérer le nom d'une médiathèque.
	 * @param {number | null} libraryId
	 * @returns {string}
	 */
	function getLibraryName(libraryId) {
		return optionsLibrary.find((library) => library.id === libraryId)?.label ?? '';
	}

	/**
	 * Liste des événements visibles après recherche, filtrage et tri.
	 */
	let visibleEvents = $derived(
		getVisibleEvents(events, {
			query: searchQuery,
			filters: {
				libraryIds: selectedLibraryId === 'all' ? [] : [Number(selectedLibraryId)],
				sections:
					selectedSection === 'all'
						? []
						: /** @type {import('#lib/utils/types.js').EventSection[]} */ ([selectedSection]),
				month: selectedMonth === 'all' ? null : Number(selectedMonth),
				year: selectedYear === 'all' ? null : Number(selectedYear),
				inscription: selectedInscription === 'all' ? null : selectedInscription === 'yes',
				genres: selectedGenre === 'all' ? [] : [selectedGenre],
				actionTypes: selectedActionType === 'all' ? [] : [selectedActionType],
				incomplete: showIncompleteOnly
			},
			sortBy:
				/** @type {'date' | 'title' | 'library' | 'date-asc' | 'date-desc' | 'title-asc' | 'library-asc' | 'updated-desc'} */ (
					selectedSortBy
				),
			sortDirection: /** @type {'asc' | 'desc'} */ (selectedSortDirection),
			getLibraryName
		})
	);

	onMount(async () => {
		try {
			await refreshEvents();
			isInitialized = true;
		} catch (error) {
			console.error('Erreur lors du chargement des événements :', error);
			initializationError = 'Impossible de charger les événements.';
		}
	});

	onMount(() => {
		return subscribeToEventChanges(() => {
			refreshEvents().catch((error) => {
				console.error('Erreur lors de la synchronisation des événements :', error);
			});
		});
	});
</script>

<div class="flex h-dvh flex-col overflow-hidden">
	<div class="shrink-0">
		<AppHeader title="Gestionnaire d'événements" bind:selectedTheme={selectedTheme.current} />
	</div>

	<main class="flex min-h-0 flex-1 flex-col gap-6 overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
		{#if isInitialized && !initializationError}
			<div class="shrink-0">
				<EventsToolbar
					eventCount={events.length}
					bind:searchQuery
					bind:filtersOpen
					libraryId={selectedLibraryId}
					section={selectedSection}
					month={selectedMonth}
					year={selectedYear}
					inscription={selectedInscription}
					genre={selectedGenre}
					actionType={selectedActionType}
					incomplete={showIncompleteOnly}
					onCreate={handleOpenCreate}
				/>

				{#if events.length > 0 && visibleEvents.length > 0}
					<div class="mt-2">
						<EventsSelectionToolbar
							selectedCount={selectedEventIds.length}
							totalCount={visibleEvents.length}
							onSelectAll={handleSelectAll}
							onDeselectAll={handleDeselectAll}
							onEdit={handleOpenBulkEdit}
							onCopy={handleCopySelected}
							onDuplicate={handleDuplicateSelected}
							onDelete={handleDeleteSelected}
						/>
					</div>
				{/if}
			</div>
		{/if}

		<div class="flex min-h-0 flex-1 gap-4">
			<section
				class="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain pr-2"
				aria-label="Liste des événements"
			>
				{#if initializationError}
					<div class="flex min-h-full items-center justify-center">
						<p class="text-error">{initializationError}</p>
					</div>
				{:else if !isInitialized}
					<div class="flex min-h-full items-center justify-center">
						<span class="loading loading-md loading-spinner" aria-label="Chargement"></span>
					</div>
				{:else if events.length === 0}
					<div class="flex min-h-full items-center justify-center">
						<EmptyEvents onOpenCreate={handleOpenCreate} />
					</div>
				{:else if visibleEvents.length === 0}
					<div class="flex min-h-full items-center justify-center">
						<p class="text-center text-base-content/60">
							Aucun événement ne correspond aux critères de recherche.
						</p>
					</div>
				{:else}
					<EventsList
						events={visibleEvents}
						bind:selectedIds={selectedEventIds}
						sortBy={selectedSortBy}
						sortDirection={selectedSortDirection}
						onEdit={handleOpenEdit}
					/>
				{/if}
			</section>

			<aside
				id="events-filters-panel"
				class="h-full shrink-0 overflow-hidden transition-[width] duration-300 ease-in-out"
				style={`width: ${filtersOpen ? '20rem' : '0'}`}
				aria-hidden={!filtersOpen}
			>
				{#if filtersOpen}
					<div
						class="h-full w-80 overflow-x-hidden overflow-y-auto overscroll-contain rounded-box border border-base-300 bg-base-200 p-4"
					>
						<EventsFilters
							bind:libraryId={selectedLibraryId}
							bind:section={selectedSection}
							bind:month={selectedMonth}
							bind:year={selectedYear}
							bind:inscription={selectedInscription}
							bind:genre={selectedGenre}
							bind:actionType={selectedActionType}
							bind:incomplete={showIncompleteOnly}
							bind:sortBy={selectedSortBy}
							bind:sortDirection={selectedSortDirection}
							{genreOptions}
							{actionTypeOptions}
							onClose={() => (filtersOpen = false)}
							onReset={handleResetFilters}
						/>
					</div>
				{/if}
			</aside>
		</div>
	</main>

	<div class="shrink-0">
		<AppFooter />
	</div>
</div>

{#if showCreateModal}
	<NewEventModal
		initialLibraryId={activeLibraryId.current}
		eventToEdit={editingEvent}
		errorMessage={saveErrorMessage}
		onErrorClose={() => (saveErrorMessage = '')}
		onClose={() => {
			showCreateModal = false;
			editingEvent = null;
			saveErrorMessage = '';
		}}
		onSave={handleSaveEvent}
	/>
{/if}

{#if showBulkEditModal}
	<div class="modal-open modal" role="presentation">
		<div class="modal-box flex flex-col gap-4">
			<h2 class="text-lg font-semibold">Modifier les événements sélectionnés</h2>

			<p class="text-sm text-base-content/60">
				{selectedEventIds.length} événement{selectedEventIds.length > 1 ? 's' : ''} concerné{selectedEventIds.length >
				1
					? 's'
					: ''}. Les champs laissés inchangés conserveront leurs valeurs actuelles.
			</p>

			<label class="form-control w-full">
				<span class="label-text mb-2">Section</span>
				<select class="select-bordered select w-full" bind:value={bulkSection}>
					<option value="__unchanged__">Ne pas modifier</option>
					<option value="Tout public">Tout public</option>
					<option value="Jeunesse">Jeunesse</option>
					<option value="Adulte">Adulte</option>
					<option value="__clear__">Effacer la section</option>
				</select>
			</label>

			<label class="form-control w-full">
				<span class="label-text mb-2">Temps fort</span>
				<input
					class="input-bordered input w-full"
					type="text"
					bind:value={bulkHighlight}
					placeholder="Laisser vide pour ne pas modifier"
				/>
			</label>

			<div class="modal-action">
				<button type="button" class="btn btn-ghost" onclick={() => (showBulkEditModal = false)}>
					Annuler
				</button>
				<button
					type="button"
					class="btn btn-primary"
					disabled={bulkSection === '__unchanged__' && !bulkHighlight.trim()}
					onclick={handleBulkEdit}
				>
					Appliquer
				</button>
			</div>
		</div>
		<button
			type="button"
			class="modal-backdrop"
			aria-label="Fermer la fenêtre"
			onclick={() => (showBulkEditModal = false)}
		></button>
	</div>
{/if}

{#if toastMessage && !showCreateModal}
	<Toast
		message={toastMessage}
		type={toastType}
		duration={2500}
		onClose={() => (toastMessage = '')}
	/>
{/if}
