<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import PageTitle from '../components/PageTitle.vue'
import SearchField from '../components/SearchField.vue'
import UmaPortrait from '../components/UmaPortrait.vue'
import { useApi } from '../api.js'
import { ago, count, plural } from '../format.js'
import { listPath, rankingPath, trainersPath } from '../links.js'
import { useHead } from '../page.js'

const route = useRoute()
const api = useApi()
const data = ref(null)
const query = ref('')
const error = ref('')

const shown = computed(() => {
  const words = query.value.toLowerCase().trim()
  return data.value?.trainers.filter((trainer) => trainer.name.toLowerCase().includes(words)) ?? []
})

useHead(() => {
  if (!data.value) return null
  const { list } = data.value
  return {
    title: `Trainers · ${list.title}`,
    description: `The ${plural(list.trainers, 'trainer')} who ranked “${list.title}” on Umatier. Open any of their Umamusume tier lists and compare it with the community vote.`,
    path: trainersPath(list),
    breadcrumb: [
      { name: list.title, path: listPath(list) },
      { name: 'Trainers', path: trainersPath(list) },
    ],
  }
})

await api
  .trainers(route.params.list)
  .then((result) => (data.value = result))
  .catch((err) => (error.value = err.message))
</script>

<template>
  <main class="page">
    <template v-if="data">
      <PageTitle class="fade-in">
        {{ count(data.list.trainers) }} {{ data.list.trainers === 1 ? 'trainer' : 'trainers' }}
        <template #subtitle>ranked {{ data.list.title }}</template>
      </PageTitle>
      <SearchField v-model="query" class="fade-in" placeholder="Find a trainer" />
      <div class="panel people fade-in">
        <RouterLink v-for="trainer in shown" :key="trainer.id" :to="rankingPath(data.list, trainer)" class="person">
          <UmaPortrait :id="trainer.avatar" size="var(--s11)" face />
          <span class="who">
            <strong>{{ trainer.name }}</strong>
            <span class="muted">Updated {{ ago(trainer.updatedAt) }}</span>
          </span>
          <AppIcon name="chevron" :size="18" class="muted" />
        </RouterLink>
        <p v-if="!shown.length" class="muted">No trainer matches.</p>
      </div>
    </template>
    <p v-else-if="error" class="muted">{{ error }}</p>
  </main>
</template>

<style scoped>
.people {
  padding: 0;
  overflow: hidden;
}

.people > p {
  padding: var(--s4);
}

.person {
  display: flex;
  align-items: center;
  gap: var(--s3);
  padding: var(--s3) var(--s4);
  color: var(--ink);
  text-decoration: none;
}

.person + .person {
  border-top: 1px solid var(--line);
}

.who {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  font-size: var(--text-small);
  color: var(--muted);
}

.who strong {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: var(--text-title);
  letter-spacing: 0.4px;
  line-height: 1.1;
  text-transform: uppercase;
}
</style>
