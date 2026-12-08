<script setup>
defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 20 },
})

const PATHS = {
  home: ['M4 11l8-7 8 7v9h-5v-6H9v6H4z'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0'],
  outfit: ['M9 4a3 3 0 0 0 6 0l5 2.5-1.5 4.5-2.5-1V20H8V10l-2.5 1L4 6.5z'],
  search: ['M18 11a7 7 0 1 1-14 0a7 7 0 1 1 14 0', 'M20 20l-4-4'],
  lists: ['M4 6h16', 'M4 12h16', 'M4 18h10'],
  user: ['M16 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0', 'M4 21c1-4 4.5-6 8-6s7 2 8 6'],
  link: ['M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1', 'M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1'],
  check: ['M5 12l5 5 9-10'],
  save: ['M5 4h11l3 3v13H5z', 'M8 4v5h7V4', 'M8 20v-6h8v6'],
  chevron: ['M9 5l7 7-7 7'],
  back: ['M15 5l-7 7 7 7'],
  bolt: ['M13 3L5 14h6l-1 7 8-11h-6z'],
  plus: ['M12 5v14', 'M5 12h14'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  trash: ['M4 7h16', 'M18 7v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7', 'M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2', 'M10 11v6', 'M14 11v6'],
  edit: ['M4 20h4l10-10-4-4L4 16z', 'M13 7l4 4'],
  clock: ['M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0', 'M12 7v5l3 2'],
  offline: ['M3 3l18 18', 'M8.5 16.5a5 5 0 0 1 7 0', 'M5 12.5a10 10 0 0 1 4-2.3', 'M19 12.5a10 10 0 0 0-3.2-2', 'M13 20a1 1 0 1 1-2 0a1 1 0 1 1 2 0'],
}
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path v-for="d in PATHS[name]" :key="d" :d="d" />
  </svg>
</template>
