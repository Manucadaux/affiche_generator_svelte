<script>
	import { Palette, Check } from '@lucide/svelte';
	import { themes } from '#lib/data/themes.js';

	let { selectedTheme = $bindable() } = $props();

	let isOpen = $state(false);

	function toggleMenu() {
		isOpen = !isOpen;
	}

	/**
	 * @param {string} themeValue
	 */
	function selectTheme(themeValue) {
		selectedTheme = themeValue;
		isOpen = false;
	}
</script>

<div class="dropdown dropdown-end" class:dropdown-open={isOpen}>
	<button
		class="btn btn-ghost btn-sm"
		aria-label="Choisir un thème"
		aria-haspopup="true"
		aria-expanded={isOpen}
		onclick={toggleMenu}
	>
		<Palette size={18} />
	</button>

	{#if isOpen}
		<ul
			tabindex="-1"
			class="dropdown-content z-50 mt-2 w-48 rounded-box border border-base-300 bg-base-100 p-2 shadow-xl"
		>
			<li class="menu-title">Choisir un thème</li>

			{#each themes as theme (theme.value)}
				<li>
					<button
						class="btn btn-block justify-start btn-ghost btn-sm"
						class:bg-base-200={selectedTheme === theme.value}
						class:font-semibold={selectedTheme === theme.value}
						aria-pressed={selectedTheme === theme.value}
						onclick={() => selectTheme(theme.value)}
					>
						{theme.label}

						{#if selectedTheme === theme.value}
							<Check size={16} class="ml-auto" />
						{/if}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>
