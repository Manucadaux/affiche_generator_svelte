<script>
	import { Menu, Undo2, Redo2 } from '@lucide/svelte';
	import EditableField from '#lib/components/ui/EditableField.svelte';
	import ThemeSelector from '#lib/components/ui/ThemeSelector.svelte';

	let {
		canUndo = false,
		canRedo = false,
		onUndo,
		onRedo,
		onMenuClick,
		documentName = $bindable(),
		onUpdateDocument,
		selectedTheme = $bindable(),
		renderHref,
		standalone = false
	} = $props();

	const homeHref = $derived(standalone ? '#home' : '/');
</script>

<header class="editorToolbar bg-base-300">
	<div class="flex min-w-0 items-center gap-3">
		<div class="tooltip tooltip-bottom" data-tip="Ouvrir le menu">
			<button
				class="btn btn-square btn-ghost btn-sm"
				onclick={onMenuClick}
				aria-label="Ouvrir le menu"
			>
				<Menu size={21} />
			</button>
		</div>

		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a href={homeHref} class="text-lg font-bold hover:text-primary">Nakomi</a>

		<div class="ml-3 min-w-0">
			<EditableField
				bind:value={documentName}
				size="editor"
				label="Nom du document"
				onSave={(value) => onUpdateDocument('name', value)}
			/>
		</div>
	</div>

	<div class="flex shrink-0 items-center gap-2">
		<div class="tooltip tooltip-bottom" data-tip="Annuler (Ctrl + Z)">
			<button
				class="btn btn-square btn-ghost btn-sm"
				disabled={!canUndo}
				onclick={onUndo}
				aria-label="Annuler"
			>
				<Undo2 size={20} />
			</button>
		</div>

		<div class="tooltip tooltip-bottom" data-tip="Rétablir (Ctrl + Y)">
			<button
				class="btn btn-square btn-ghost btn-sm"
				disabled={!canRedo}
				onclick={onRedo}
				aria-label="Rétablir"
			>
				<Redo2 size={20} />
			</button>
		</div>

		<div class="divider mx-1 divider-horizontal"></div>

		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a href={renderHref} class="btn btn-primary btn-sm"> Générer le PDF </a>

		<ThemeSelector bind:selectedTheme />
	</div>
</header>

<style>
	.editorToolbar {
		position: fixed;
		inset: 0 0 auto 0;
		z-index: 20;

		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;

		min-height: 54px;
		padding: 6px 16px;
		box-sizing: border-box;

		border-bottom: 1px solid var(--color-base-300);
	}
</style>
