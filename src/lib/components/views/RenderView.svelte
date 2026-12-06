<script>
	import { onMount, tick } from 'svelte';

	import { optionsLibrary, optionsMonth, defaultStyles } from '#lib/data/options.js';
	import { getDocument as getStoredDocument } from '#lib/utils/documents/documentStorage.js';

	import PageAffiche from '#lib/components/affiche/PageAffiche.svelte';

	/**
	 * @typedef {import('#lib/utils/types.js').AppDocument} AppDocument
	 * @typedef {import('#lib/utils/types.js').Page} Page
	 * @typedef {import('#lib/utils/types.js').Styles} Styles
	 */

	const IMAGE_READY_TIMEOUT = 15000;
	const IMAGE_CHECK_INTERVAL = 100;

	/**
	 * @typedef {Object} Props
	 * @property {string | null} documentId
	 * @property {() => void} onFinish
	 */

	/** @type {Props} */
	let { documentId, onFinish } = $props();

	/** @type {AppDocument | null} */
	let activeDocument = $state(/** @type {AppDocument | null} */ (null));

	/** @type {Page[]} */
	let pages = $derived(activeDocument?.pages ?? []);

	let selectedLibrary = $derived(
		optionsLibrary.find((option) => option.id === activeDocument?.libraryId) ?? null
	);

	let selectedMonth = $derived(
		optionsMonth.find((option) => option.id === activeDocument?.monthId) ?? null
	);

	/** @type {Styles} */
	let pdfStyles = $derived({
		...defaultStyles,
		...(activeDocument?.styles ?? {}),
		zoom: 100
	});

	let documentName = $derived(activeDocument?.name ?? 'Mon document');

	/** @type {HTMLDivElement | null} */
	let target = $state(/** @type {HTMLDivElement | null} */ (null));

	let exporting = $state(false);
	let status = $state('Préparation du PDF...');

	function handleSelectEvent() {}

	/**
	 * Attend que les images des événements soient prêtes.
	 * @param {HTMLElement[]} events
	 * @param {number} timeout
	 * @returns {Promise<boolean>}
	 */
	async function waitForEventImages(events, timeout = IMAGE_READY_TIMEOUT) {
		const deadline = Date.now() + timeout;

		while (events.some((event) => event.dataset.imageReady !== 'true')) {
			if (Date.now() >= deadline) {
				return false;
			}

			await new Promise((resolve) => setTimeout(resolve, IMAGE_CHECK_INTERVAL));
		}

		return true;
	}

	/**
	 * Génère et télécharge le PDF.
	 * @returns {Promise<void>}
	 */
	async function exportPdf() {
		const renderer = target;

		if (exporting || !renderer) return;

		/** @type {NodeListOf<HTMLElement>} */
		const divs = renderer.querySelectorAll(':scope > .page');

		if (divs.length === 0) {
			status = 'Aucune affiche à exporter.';
			return;
		}

		exporting = true;
		status = 'Génération du PDF en cours...';

		await tick();

		try {
			const { default: html2canvas } = await import('html2canvas-pro');
			const { jsPDF } = await import('jspdf');

			const pdf = new jsPDF({
				orientation: 'portrait',
				unit: 'mm',
				format: 'a3',
				compress: true
			});

			for (let i = 0; i < divs.length; i++) {
				const canvas = await html2canvas(divs[i], {
					scale: 3.125,
					useCORS: true,
					backgroundColor: '#ffffff',
					logging: false
				});

				const image = canvas.toDataURL('image/png');

				const pageWidth = pdf.internal.pageSize.getWidth();
				const pageHeight = pdf.internal.pageSize.getHeight();

				const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);

				const imageWidth = canvas.width * ratio;
				const imageHeight = canvas.height * ratio;

				const x = (pageWidth - imageWidth) / 2;
				const y = (pageHeight - imageHeight) / 2;

				if (i > 0) {
					pdf.addPage();
				}

				pdf.addImage(image, 'PNG', x, y, imageWidth, imageHeight);
			}

			const safeDocumentName =
				(documentName || 'Mon document')
					.trim()
					.replace(/[<>:"/\\|?*]/g, '-')
					.replace(/\s+$/g, '')
					.replace(/[. ]+$/, '') || 'Mon document';

			pdf.save(`${safeDocumentName}.pdf`);

			status = 'PDF généré avec succès !';

			setTimeout(() => {
				onFinish();
			}, 1500);
		} catch (error) {
			console.error('Erreur lors de la génération du PDF :', error);
			status = 'Une erreur est survenue lors de la génération du PDF.';
			exporting = false;
		}
	}

	onMount(async () => {
		if (!documentId) {
			status = 'Aucun document sélectionné pour l’export.';
			return;
		}

		try {
			activeDocument = await getStoredDocument(documentId);

			if (!activeDocument) {
				status = 'Ce document est introuvable. Il a peut-être été supprimé.';
				return;
			}
		} catch (error) {
			console.error('Erreur lors du chargement du document :', error);
			status = 'Impossible de charger le document. Veuillez réessayer.';
			return;
		}

		await tick();

		const renderer = target;

		if (!renderer) {
			status = 'Impossible de préparer les affiches pour l’export.';
			return;
		}

		await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

		await document.fonts.ready;

		/** @type {HTMLElement[]} */
		const events = Array.from(renderer.querySelectorAll('.event'));

		const imagesReady = await waitForEventImages(events);

		if (!imagesReady) {
			status =
				'Le chargement de certaines images a pris trop de temps. Retournez à l’éditeur et réessayez.';
			return;
		}

		/** @type {HTMLElement[]} */
		const backgroundImages = Array.from(renderer.querySelectorAll('.imgContainer'));

		await Promise.all(
			backgroundImages.map(async (container) => {
				const background = getComputedStyle(container).backgroundImage;
				const match = background.match(/^url\(["']?(.*?)["']?\)$/);

				if (!match) return;

				const image = new Image();
				image.src = match[1];

				await image.decode().catch(() => {});
			})
		);

		await exportPdf();
	});
</script>

<div class="toolbar">
	<p>{status}</p>
	<button onclick={onFinish} disabled={exporting}> Retour à l'éditeur </button>
</div>

<div class="renderer" bind:this={target}>
	{#each pages as page (page.id)}
		<PageAffiche
			{selectedLibrary}
			{selectedMonth}
			{page}
			styles={pdfStyles}
			onSelectEvent={handleSelectEvent}
			selectedEventId={null}
		/>
	{/each}
</div>

{#if exporting}
	<div class="loadingOverlay">
		<div class="loaderContent">
			<span class="loader"></span>
			<p>{status}</p>
			<p>Veuillez patienter...</p>
		</div>
	</div>
{/if}

<style>
	.toolbar {
		padding: 15px;
		text-align: center;
	}

	.renderer {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 20px;
	}

	.loadingOverlay {
		position: fixed;
		inset: 0;
		z-index: 9999;
		background: rgba(0, 0, 0, 0.65);
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.loaderContent {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 20px;
		color: white;
		font-size: 1.2rem;
	}

	.loader {
		width: 60px;
		height: 60px;
		border: 6px solid rgba(255, 255, 255, 0.3);
		border-top-color: white;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
