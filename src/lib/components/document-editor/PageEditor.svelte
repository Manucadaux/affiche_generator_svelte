<script>
	import PageAffiche from '#lib/components/affiche/PageAffiche.svelte';
	import PageToolbar from '#lib/components/document-editor/PageToolbar.svelte';

	/**
	 * @typedef {import('#lib/utils/types.js').Page} Page
	 * @typedef {import('#lib/utils/types.js').Styles} Styles
	 */

	/**
	 * @typedef {Object} Option
	 * @property {number} id
	 * @property {string} label
	 * @property {string} text
	 */

	/**
	 * @typedef {Object} Props
	 * @property {number} pageNumber
	 * @property {number} totalPages
	 * @property {Option | null} selectedLibrary
	 * @property {Option | null} selectedMonth
	 * @property {Page} page
	 * @property {Styles} styles
	 * @property {boolean} canDelete
	 * @property {(pageId: string) => void} onDeletePage
	 * @property {(pageId: string) => void} onAddEvent
	 * @property {(pageId: string) => void} onRemoveEvent
	 * @property {(pageId: string, reverse: boolean) => void} onToggleReverse
	 * @property {(pageId: string) => void} onToggleLock
	 * @property {(eventId: string) => void} onSelectEvent
	 * @property {boolean} isEditing
	 * @property {(pageId: string) => void} onAddPage
	 * @property {(pageId: string) => void} onDuplicatePage
	 * @property {string | null} selectedEventId
	 */

	/** @type {Props} */
	let {
		pageNumber,
		totalPages,
		selectedLibrary,
		selectedMonth,
		page,
		styles,
		canDelete,
		onDeletePage,
		onAddEvent,
		onRemoveEvent,
		onToggleReverse,
		onToggleLock,
		onSelectEvent,
		isEditing,
		onAddPage,
		onDuplicatePage,
		selectedEventId
	} = $props();
</script>

<div class="afficheCard card border border-base-300 bg-base-100">
	<PageToolbar
		{pageNumber}
		{totalPages}
		{page}
		{canDelete}
		{onDeletePage}
		{onAddEvent}
		{onRemoveEvent}
		{onToggleReverse}
		{onToggleLock}
		{onAddPage}
		{onDuplicatePage}
	/>

	<div class="pageContainer bg-base-200" class:editing={isEditing}>
		<PageAffiche
			{selectedLibrary}
			{selectedMonth}
			{page}
			{styles}
			{onSelectEvent}
			{selectedEventId}
		/>
	</div>
</div>

<style>
	.pageContainer {
		width: 100%;
		height: fit-content;
		overflow: auto;
		box-sizing: border-box;
		position: relative;
		padding: 20px 0;
		transition: transform 500ms ease;
	}

	.pageContainer.editing {
		transform: translateX(-200px);
	}

	.afficheCard {
		overflow: hidden;
	}
</style>
