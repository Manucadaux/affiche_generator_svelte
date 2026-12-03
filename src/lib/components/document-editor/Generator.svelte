<script>
	import EditorToolbar from '#lib/components/document-editor/EditorToolbar.svelte';
	import DocumentOptions from '#lib/components/document-editor/generator/DocumentOptions.svelte';
	import DisplayOptions from '#lib/components/document-editor/generator/DisplayOptions.svelte';
	import GeneratorOptions from '#lib/components/document-editor/generator/GeneratorOptions.svelte';
	import GeneratorColors from '#lib/components/document-editor/generator/GeneratorColors.svelte';
	import GeneratorMenu from '#lib/components/document-editor/generator/GeneratorMenu.svelte';

	let {
		nbPages,
		optionsLibrary,
		optionsMonth,
		selectedLibrary = $bindable(),
		selectedMonth = $bindable(),
		styles = $bindable(),
		selectedTheme = $bindable(),
		documentName = $bindable(),
		onAddPage,
		onDeleteLastPage,
		renderHref,
		documents = [],
		currentDocumentId,
		onNavigateHome,
		onNavigate,
		onUpdateDocument,
		onUpdateStyle,
		onBeginColorEdit,
		onEndColorEdit,
		canUndo = false,
		canRedo = false,
		onUndo,
		onRedo,
		standalone = false
	} = $props();

	let isMenuOpen = $state(false);
</script>

<EditorToolbar
	{canUndo}
	{canRedo}
	{onUndo}
	{onRedo}
	{renderHref}
	{standalone}
	bind:selectedTheme
	bind:documentName
	{onUpdateDocument}
	onMenuClick={() => (isMenuOpen = !isMenuOpen)}
/>

<div class="generator bg-base-300">
	{#if isMenuOpen}
		<GeneratorMenu
			{documents}
			{currentDocumentId}
			{onNavigateHome}
			{onNavigate}
			onClose={() => (isMenuOpen = false)}
		/>
	{/if}

	<DocumentOptions {nbPages} {onAddPage} {onDeleteLastPage} />

	<DisplayOptions bind:styles />

	<GeneratorOptions
		{optionsLibrary}
		{optionsMonth}
		bind:selectedLibrary
		bind:selectedMonth
		{onUpdateDocument}
	/>

	<GeneratorColors bind:styles {onUpdateStyle} {onBeginColorEdit} {onEndColorEdit} />

	<p class="mt-6 mb-6 text-sm text-base-content/60">
		Un problème ou un bug ? Veuillez me contacter par mail
		<a href="mailto:m.ortiz@agglo-pau.fr" class="link">m.ortiz@agglo-pau.fr</a>
		ou par Teams !
	</p>
</div>

<style>
	.generator {
		width: 310px;
		padding: 0 20px;
		height: calc(100% - 54px);
		position: fixed;
		top: 54px;
		left: 0;
		overflow-y: auto;
	}
</style>
