<script lang="ts">
	import { onMount } from "svelte";
	import { ExchangeNames, Exchanges } from "../../routes/constants";
	import { PUBLIC_API_URL } from "$env/static/public";
	import clsx from "clsx";
	import dayjs, { type Dayjs } from "dayjs";
	import relativeTime from "dayjs/plugin/relativeTime";
	dayjs.extend(relativeTime);

	const { serviceName, url = "" }: { serviceName: Exchanges; url: string } =
		$props();

	const translatedServiceName = $derived(ExchangeNames[serviceName]);

	let rates = $state<Record<string, number | null>>({});
	let isLoading = $state(false);
	let now = $state(dayjs());
	let lastUpdatedAt: Dayjs | null = $state(null);
	let controller: AbortController | null = null;

	const fetchServiceRates = async () => {
		controller?.abort();
		controller = new AbortController();

		try {
			isLoading = true;
			const response = await fetch(
				`${PUBLIC_API_URL}/exchanges/${serviceName}/rates`,
				controller ? { signal: controller.signal } : {},
			);

			if (!response.ok) {
				throw new Error("Failed to load rates");
			}

			rates = await response.json();
			lastUpdatedAt = dayjs();
		} catch (e) {
			if (e instanceof DOMException && e.name === "AbortError") {
				return;
			}
			// oxlint-disable-next-line
			console.error("Failed to fetch rates:", e);
		} finally {
			isLoading = false;
		}
	};

	onMount(() => {
		fetchServiceRates();
		const id = setInterval(fetchServiceRates, 60_000);
		return () => clearInterval(id);
	});

	const isUnavailable = $derived(
		Object.values(rates).every((rate) => !rate),
	);

	$effect(() => {
		const id = setInterval(() => (now = dayjs()), 60_000);
		return () => clearInterval(id);
	});

	const updatedDuration = $derived(
		lastUpdatedAt ? now.from(lastUpdatedAt) : null,
	);
</script>

<article
	class={clsx(
		"group relative flex flex-col min-h-50 overflow-hidden rounded-2xl border p-5",
		"transition duration-200",
		{
			"border-zinc-800/80 bg-zinc-900/40 opacity-75": isUnavailable,
			"border-zinc-800 bg-zinc-900/80 shadow-[0_16px_50px_-28px_rgba(0,0,0,0.9)] hover:-translate-y-0.5 hover:border-zinc-700 hover:bg-zinc-900":
				!isUnavailable,
		},
	)}
>
	{#if !isUnavailable}
		<div
			class="pointer-events-none absolute inset-x-0 top-0 h-px
             bg-linear-to-r from-transparent via-zinc-600/60
             to-transparent"
		></div>
	{/if}

	<div class="mb-6 flex items-start justify-between gap-4 relative">
		<div class="min-w-0">
			<h2
				aria-label="service name"
				class={[
					"truncate text-lg font-semibold tracking-tight",
					isUnavailable ? "text-zinc-500" : "text-zinc-100",
				].join(" ")}
			>
				<a href={url} target="_blank" rel="noopener">
					{translatedServiceName}
				</a>
			</h2>

			<p class="mt-1 text-sm text-zinc-600">
				{updatedDuration
					? `Last updated ${updatedDuration}`
					: "Source is unavailable"}
			</p>

			<div
				class={clsx("pointer absolute right-1 top-1", {
					"animate-spin": isLoading,
				})}
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 16 16"
					fill="currentColor"
					class="h-4 w-4"
				>
					<path
						fill-rule="evenodd"
						d="M13.836 2.477a.75.75 0 0 1 .75.75v3.182a.75.75 0 0 1-.75.75h-3.182a.75.75 0 0 1 0-1.5h1.37l-.84-.841a4.5 4.5 0 0 0-7.08.932.75.75 0 0 1-1.3-.75 6 6 0 0 1 9.44-1.242l.842.84V3.227a.75.75 0 0 1 .75-.75Zm-.911 7.5A.75.75 0 0 1 13.199 11a6 6 0 0 1-9.44 1.241l-.84-.84v1.371a.75.75 0 0 1-1.5 0V9.591a.75.75 0 0 1 .75-.75H5.35a.75.75 0 0 1 0 1.5H3.98l.841.841a4.5 4.5 0 0 0 7.08-.932.75.75 0 0 1 1.025-.273Z"
						clip-rule="evenodd"
					/>
				</svg>
			</div>
		</div>
	</div>

	<div class="divide-y divide-zinc-800/70">
		{#each Object.entries(rates) as [currencyName, rate]}
			{@const isAvailable = rate !== null}

			<div class="flex min-h-10 items-center justify-between gap-4">
				<span
					class={[
						"text-sm font-medium",
						isAvailable ? "text-zinc-400" : "text-zinc-600",
					].join(" ")}
				>
					{currencyName}
				</span>

				{#if isAvailable}
					<span
						class="font-mono text-base font-semibold tabular-nums
                   text-zinc-100"
					>
						{rate}
					</span>
				{:else}
					<span class="flex items-center gap-2 text-sm text-zinc-600">
						No data
					</span>
				{/if}
			</div>
		{/each}
	</div>
</article>
