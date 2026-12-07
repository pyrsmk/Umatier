<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import CreateListSheet from '../components/CreateListSheet.vue'
import ListCard from '../components/ListCard.vue'
import SearchField from '../components/SearchField.vue'
import { api } from '../api.js'
import { signedIn } from '../auth.js'
import { groupsLabel, isVisible } from '../catalog.js'
import { online } from '../network.js'

const route = useRoute()
const router = useRouter()
const query = ref(route.query.q ?? '')
const lists = ref([])
const exact = ref(null)
const loading = ref(true)
const creating = ref(false)
let timer = null

const typed = computed(() => query.value.trim())

async function search() {
  const data = await api.lists({ q: typed.value }).catch(() => ({ lists: [], exact: null }))
  lists.value = data.lists
  exact.value = data.exact
  loading.value = false
}

watch(
  query,
  () => {
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(search, 250)
    router.replace({ query: typed.value ? { q: typed.value } : {} })
  },
  { immediate: true },
)

function startCreating() {
  if (!signedIn.value) return router.push({ path: '/signin', query: { next: route.fullPath } })
  creating.value = true
}
</script>

<template>
  <main class="page">
    <SearchField v-model="query" placeholder="Search or name a list…" />
    <section v-if="typed && !exact && !loading" class="panel create">
      <span class="icon"><AppIcon name="plus" :size="28" /></span>
      <h2>No list called “{{ typed }}” yet</h2>
      <p class="muted">List names are unique, and this one is free. Start it and everyone can rank it.</p>
      <AppButton :disabled="!online" @click="startCreating"><AppIcon name="plus" />Create this list</AppButton>
    </section>
    <h2 v-if="lists.length">{{ typed ? (exact ? 'Lists' : 'Similar lists') : 'Popular lists' }}</h2>
    <ListCard
      v-for="list in lists"
      :key="list.id"
      :to="`/l/${list.id}`"
      :title="list.title"
      :meta="groupsLabel(list)"
      :previews="list.top.filter(isVisible)"
      :count="list.trainers"
    />
    <CreateListSheet :open="creating" :title="typed" @close="creating = false" @created="(id) => router.push(`/l/${id}/edit`)" />
  </main>
</template>

<style scoped>
.create {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s3);
  text-align: center;
}

.icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--s14);
  height: var(--s14);
  border-radius: 50%;
  background: var(--soft);
  color: var(--blue);
}

.create .button {
  align-self: stretch;
}
</style>
