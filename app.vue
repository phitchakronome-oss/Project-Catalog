<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<style>
:root {
  --ink: #17140f;
  --ink-soft: #3b362d;
  --paper: #f7f4ee;
  --rule: #e3ddd0;
  --accent: #d4880f;
}

html, body {
  margin: 0;
  padding: 0;
  scroll-behavior: smooth;
  font-family: 'Anuphan', system-ui, sans-serif;
  background-color: var(--paper);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  letter-spacing: -0.003em;
}

h1, h2, h3, h4 {
  font-family: 'Bai Jamjuree', 'Anuphan', sans-serif;
  letter-spacing: -0.015em;
  text-wrap: balance;
}

::selection { background: #f5c400; color: var(--ink); }

/* Flatter, less "SaaS template" surfaces: crisp rules instead of soft glows */
.shadow-sm, .shadow-md, .shadow-lg, .shadow-xl, .shadow-2xl { --tw-shadow-color: rgba(23, 20, 15, 0.12); }
.rounded-2xl { border-radius: 0.875rem; }
.rounded-3xl { border-radius: 1rem; }
input:focus-visible, button:focus-visible, a:focus-visible { outline-color: var(--accent); }
</style>
