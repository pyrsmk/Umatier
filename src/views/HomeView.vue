<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import AppSpinner from '../components/AppSpinner.vue'
import CreateListSheet from '../components/CreateListSheet.vue'
import ListCard from '../components/ListCard.vue'
import LogoMark from '../components/LogoMark.vue'
import SearchField from '../components/SearchField.vue'
import { api } from '../api.js'
import { signedIn } from '../auth.js'
import { groupsLabel, visibleIn } from '../catalog.js'
import { editPath, listPath } from '../links.js'
import { online } from '../network.js'
import { askSignIn } from '../signin.js'

const route = useRoute()
const router = useRouter()
const query = ref(route.query.q ?? '')
const results = ref([])
const exact = ref(null)
const popular = ref(null)
const fresh = ref(null)
const loading = ref(false)
const creating = ref(false)
const draft = ref('')
let timer = null

const typed = computed(() => query.value.trim())
const blocks = computed(() =>
  typed.value
    ? [{ id: 'results', title: exact.value ? 'Lists' : 'Similar lists', lists: loading.value ? null : results.value }]
    : [
        { id: 'popular', title: 'Popular lists', lists: popular.value },
        { id: 'new', title: 'New lists', lists: fresh.value },
      ],
)

async function search() {
  const data = await api.search(typed.value).catch(() => ({ lists: [], exact: null }))
  results.value = data.lists
  exact.value = data.exact
  loading.value = false
}

watch(
  typed,
  () => {
    clearTimeout(timer)
    router.replace({ query: typed.value ? { q: typed.value } : {} })
    if (!typed.value) return
    loading.value = true
    timer = setTimeout(search, 250)
  },
  { immediate: true },
)

watch(
  () => route.query.q ?? '',
  (q) => {
    if (q !== typed.value) query.value = q
  },
)

const loadBlock =(sort, target) =>
  api
    .lists(sort)
    .then((data) => (target.value = data.lists))
    .catch(() => (target.value = []))

loadBlock('popular', popular)
loadBlock('new', fresh)

function startCreating(title) {
  if (!signedIn.value) return askSignIn(route.fullPath)
  draft.value = title
  creating.value = true
}
</script>

<template>
  <main class="page home">
    <div class="intro">
      <div class="stack">
        <div class="title">
          <LogoMark class="mark" />
          <h1>Every uma, ranked by everyone.</h1>
        </div>
        <p class="muted">Pick a list, place the umas, and see where the community lands.</p>
      </div>
      <SearchField v-model="query" placeholder="Search or name a list…" autofocus />
    </div>
    <section v-if="typed && !exact && !loading" class="panel create fade-in">
      <h2>No list called “{{ typed }}” yet</h2>
      <p class="muted">List names are unique, and this one is free. Start it and everyone can rank it.</p>
      <AppButton :disabled="!online" @click="startCreating(typed)"><AppIcon name="plus" :size="16" />Create this list</AppButton>
    </section>
    <template v-for="block in blocks" :key="block.id">
      <section v-if="!block.lists || block.lists.length" class="section">
        <h2>{{ block.title }}</h2>
        <AppSpinner v-if="!block.lists" />
        <div v-else class="cards fade-in">
          <ListCard
            v-for="list in block.lists"
            :key="list.id"
            :to="listPath(list)"
            :title="list.title"
            :meta="groupsLabel(list)"
            meta-icon="outfit"
            :previews="visibleIn(list, list.top)"
            :count="list.trainers"
          />
        </div>
      </section>
    </template>
    <p v-if="!typed && popular && !popular.length" class="muted">No list yet. Search a name to start the very first one.</p>
    <AppButton v-if="!typed && popular" class="new" :disabled="!online" @click="startCreating('')"><AppIcon name="plus" :size="16" />Create a new list</AppButton>
    <CreateListSheet :open="creating" :title="draft" @close="creating = false" @created="(list) => router.push(editPath(list))" />
  </main>
</template>

<style scoped>
.home {
  gap: var(--s10);
  padding-top: var(--s10);
}

.intro {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
}

.title {
  display: flex;
  align-items: center;
  gap: var(--s3);
}

.mark {
  flex: none;
  width: var(--s11);
  height: var(--s11);
}

.new {
  align-self: center;
}

.create {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s3);
  border: 2px dashed var(--line);
  text-align: center;
}

.section {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
}

@media (max-width: 560px) {
  .home {
    gap: var(--s4);
    padding-top: var(--s6);
  }
}
</style>
