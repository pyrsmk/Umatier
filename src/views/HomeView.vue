<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import AppSpinner from '../components/AppSpinner.vue'
import CreateListSheet from '../components/CreateListSheet.vue'
import ListCard from '../components/ListCard.vue'
import LogoMark from '../components/LogoMark.vue'
import SearchField from '../components/SearchField.vue'
import { useApi } from '../api.js'
import { groupsLabel, visibleIn } from '../catalog.js'
import { editPath, listPath } from '../links.js'
import { online } from '../network.js'
import { HOME, useHead } from '../page.js'
import { useSession } from '../session.js'

const PAGE = 50

const route = useRoute()
const router = useRouter()
const api = useApi()
const session = useSession()
const query = ref(route.query.q ?? '')
const lists = ref(null)
const loading = ref(false)
const complete = ref(false)
const creating = ref(false)
const end = ref(null)
let timer = null
let generation = 0
let observer = null

const typed = computed(() => query.value.trim())

async function more() {
  if (loading.value || complete.value) return
  loading.value = true
  const current = generation
  const data = await api.lists({ q: typed.value, offset: lists.value?.length ?? 0 }).catch(() => ({ lists: [] }))
  if (current !== generation) return
  lists.value = [...(lists.value ?? []), ...data.lists]
  complete.value = data.lists.length < PAGE
  loading.value = false
  await nextTick()
  observer?.unobserve(end.value)
  observer?.observe(end.value)
}

function restart() {
  generation += 1
  lists.value = null
  loading.value = false
  complete.value = false
  return more()
}

watch(typed, () => {
  clearTimeout(timer)
  router.replace({ query: typed.value ? { q: typed.value } : {} })
  generation += 1
  lists.value = null
  timer = setTimeout(restart, typed.value ? 250 : 0)
})

watch(
  () => route.query.q ?? '',
  (q) => {
    if (q !== typed.value) query.value = q
  },
)

useHead(() => HOME)

onMounted(() => {
  observer = new IntersectionObserver(([entry]) => entry.isIntersecting && lists.value && more(), { rootMargin: '600px' })
  observer.observe(end.value)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  observer?.disconnect()
})

function startCreating() {
  if (!session.signedIn.value) return session.askSignIn(route.fullPath)
  creating.value = true
}

await restart()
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
      <AppButton class="new" :disabled="!online" @click="startCreating"><AppIcon name="plus" :size="16" />Create a new list</AppButton>
      <SearchField v-model="query" placeholder="Search a list…" autofocus />
    </div>
    <section v-if="!lists || lists.length" class="section">
      <div v-if="lists" class="cards fade-in">
        <ListCard
          v-for="list in lists"
          :key="list.id"
          :to="listPath(list)"
          :title="list.title"
          :meta="groupsLabel(list)"
          meta-icon="outfit"
          :previews="visibleIn(list, list.top)"
          :count="list.trainers"
        />
      </div>
      <AppSpinner v-if="!lists || loading" />
    </section>
    <p v-if="!typed && lists && !lists.length" class="muted">No list yet. Create the very first one.</p>
    <div ref="end" />
    <CreateListSheet :open="creating" @close="creating = false" @created="(list) => router.push(editPath(list))" />
  </main>
</template>

<style scoped>
.home {
  gap: var(--s4);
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
  margin: var(--s10) 0;
}

.section {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
}

@media (max-width: 560px) {
  .home {
    padding-top: var(--s6);
  }

  .new {
    margin: 0;
  }
}
</style>
