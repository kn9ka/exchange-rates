<script lang="ts">
	import ExchangeCard from "../components/ExchangeCard/ExchangeCard.svelte";
	import { Exchanges } from "./constants";

	let { data } = $props();

	const checkServiceName = (serviceName: string): serviceName is Exchanges => {
		return Object.values(Exchanges).includes(serviceName as Exchanges);
	};
</script>

<svelte:head>
	<title>Exchange rates</title>
	<meta
		name="description"
		content="Exchange rates for Zolotaya Korona and Contact"
	/>
</svelte:head>

<section class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
	{#each Object.entries(data.services) as [serviceName, values]}
		{#if checkServiceName(serviceName)}
			<ExchangeCard {serviceName} url={values.url} />
		{/if}
	{/each}
</section>

<style lang="postcss">
	@reference "tailwindcss";
</style>
