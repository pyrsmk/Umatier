<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import PageTitle from '../components/PageTitle.vue'
import SearchField from '../components/SearchField.vue'
import UmaPortrait from '../components/UmaPortrait.vue'
import { api } from '../api.js'
import { ago, count } from '../format.js'

const route = useRoute()
const id = route.params.id
const data = ref(null)
const query = ref('')
const error = ref('')

const shown = computed(() => {
  const words = query.value.toLowerCase().trim()
  return data.value?.trainers.filter((trainer) => trainer.name.toLowerCase().includes(words)) ?? []
})

api
  .trainers(id)
  .then((result) => (data.value = result))
  .catch((err) => (error.value = err.message))
</script>

<template>
  <main class="page">
    <template v-if="data">
      <div class="stack">
        <PageTitle>{{ count(data.list.trainers) }} {{ data.list.trainers === 1 ? 'trainer' : 'trainers' }}</PageTitle>
        <p class="muted">ranked <strong>{{ data.list.title }}</strong></p>
      </div>
      <SearchField v-model="query" placeholder="Find a trainer" />
      <div class="panel people">
        <RouterLink v-for="trainer in shown" :key="trainer.id" :to="`/l/${id}/u/${trainer.id}`" class="person">
          <UmaPortrait :id="trainer.avatar" size="var(--s11)" :tooltip="false" />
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
  padding: var(--s3);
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
}

.who strong {
  font-size: var(--text-card);
}
</style>
