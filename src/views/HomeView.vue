<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import ListCard from '../components/ListCard.vue'
import SearchField from '../components/SearchField.vue'
import { api } from '../api.js'
import { groupsLabel, isVisible } from '../catalog.js'

const SORTS = [
  { id: 'popular', label: 'Popular' },
  { id: 'new', label: 'New' },
]

const router = useRouter()
const sort = ref('popular')
const query = ref('')
const lists = ref([])
const loading = ref(true)

watch(
  sort,
  async () => {
    loading.value = true
    lists.value = await api
      .lists({ sort: sort.value })
      .then((data) => data.lists)
      .catch(() => [])
    loading.value = false
  },
  { immediate: true },
)

const search = () => router.push({ path: '/search', query: { q: query.value } })
</script>

<template>
  <main class="page">
    <div class="stack">
      <h1>Every uma, ranked by everyone.</h1>
      <p class="muted">Pick a list, place the umas, and see where the community lands.</p>
    </div>
    <form @submit.prevent="search"><SearchField v-model="query" /></form>
    <div class="sorts" role="tablist" aria-label="Sort lists">
      <button v-for="option in SORTS" :key="option.id" type="button" role="tab" :aria-selected="sort === option.id" @click="sort = option.id">
        {{ option.label }}
      </button>
    </div>
    <ListCard
      v-for="list in lists"
      :key="list.id"
      :to="`/l/${list.id}`"
      :title="list.title"
      :meta="groupsLabel(list)"
      :previews="list.top.filter(isVisible)"
      :count="list.trainers"
    />
    <p v-if="!loading && !lists.length" class="muted">No list yet. Search a name to start the very first one.</p>
  </main>
</template>

<style scoped>
.sorts {
  display: flex;
  gap: var(--s2);
}

.sorts button {
  height: var(--s10);
  padding: 0 var(--s4);
  border: 0;
  border-radius: 999px;
  background: var(--surface);
  color: var(--blue);
  font-weight: 800;
}

.sorts button[aria-selected='true'] {
  background: var(--blue);
  color: #ffffff;
}
</style>
