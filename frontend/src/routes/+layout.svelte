<script>
	import Header from "../components/Header/Header.svelte";
	import Footer from "../components/Footer/Footer.svelte";
	import "../app.css";
</script>

<main class="relative overflow-hidden text-zinc-100 min-h-dvh bg-[#09090b]">
	<!-- Фоновое свечение -->
	<div class="pointer-events-none absolute inset-0 overflow-hidden">
		<div
			class="absolute left-1/2 -top-65
             h-140 w-190
             -translate-x-1/2
             rounded-full
             bg-zinc-700/10
             blur-[140px]"
		></div>

		<div
			class="absolute -bottom-65 -right-45
             h-120 w-120
             rounded-full
             bg-slate-700/10
             blur-[140px]"
		></div>
	</div>

	<div
		class="relative z-10 mx-auto min-h-screen w-full max-w-7xl
           px-5 py-10
           sm:px-8 sm:py-12
           lg:px-10 lg:py-16"
	>
		<Header />
		<slot />
		<Footer />
	</div>
</main>
