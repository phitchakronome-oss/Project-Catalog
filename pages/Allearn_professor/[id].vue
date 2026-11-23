<script setup lang="ts">
const route = useRoute()
const id = route.params.id as string

if (id) {
  await navigateTo(`/Allearn_professor?id=${encodeURIComponent(id)}`, { replace: true })
} else {
  await navigateTo('/Allearn_professor', { replace: true })
}
</script>

<template>
  <div class="min-h-screen bg-[#F7F5FF]" />
</template>
