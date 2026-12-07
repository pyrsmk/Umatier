<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import ListCard from '../components/ListCard.vue'
import UmaPortrait from '../components/UmaPortrait.vue'
import { api } from '../api.js'
import { isVisible, nameOf } from '../catalog.js'
import { monthYear } from '../format.js'
import { me, signOut } from '../me.js'
import { placed } from '../tiers.js'

const route = useRoute()
const router = useRouter()
const data = ref(null)
const error = ref('')

const self = computed(() => me.profile?.id === route.params.id)
const umasPlaced = computed(() => data.value?.rankings.reduce((sum, ranking) => sum + placed(ranking.tiers).length, 0) ?? 0)

watch(
  () => route.params.id,
  (id) => {
    data.value = null
    api
      .profile(id)
      .then((result) => (data.value = result))
      .catch((err) => (error.value = err.message))
  },
  { immediate: true },
)

function topPick(tiers) {
  const first = placed(tiers).find(isVisible)
  return first ? `Top pick: ${nameOf(first)}` : 'Nothing placed yet'
}

async function leave() {
  await signOut()
  router.push('/')
}
</script>

<template>
  <main class="page">
    <template v-if="data">
      <section class="panel header">
        <UmaPortrait :id="data.profile.avatar" size="var(--s24)" :tooltip="false" class="avatar" />
        <h1>{{ data.profile.name }}</h1>
        <span class="muted">Trainer since {{ monthYear(data.profile.createdAt) }}</span>
        <div class="stats">
          <span><strong>{{ data.rankings.length }}</strong>lists ranked</span>
          <span><strong>{{ umasPlaced }}</strong>umas placed</span>
        </div>
      </section>
      <div v-if="self" class="actions">
        <AppButton variant="ghost" to="/setup">Edit profile</AppButton>
        <AppButton variant="ghost" @click="leave">Sign out</AppButton>
      </div>
      <h2>Lists ranked</h2>
      <ListCard
        v-for="ranking in data.rankings"
        :key="ranking.list.id"
        :to="`/l/${ranking.list.id}/u/${data.profile.id}`"
        :title="ranking.list.title"
        :meta="topPick(ranking.tiers)"
        :previews="placed(ranking.tiers).filter(isVisible)"
        :count="ranking.list.trainers"
      />
      <p v-if="!data.rankings.length" class="muted">No list ranked yet.</p>
    </template>
    <p v-else-if="error" class="muted">{{ error }}</p>
  </main>
</template>

<style scoped>
.header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s2);
  text-align: center;
}

.avatar :deep(img) {
  border: 4px solid var(--blue);
  box-shadow: 0 0 0 4px var(--soft);
}

.stats {
  display: flex;
  gap: var(--s3);
  margin-top: var(--s2);
}

.stats span {
  display: flex;
  flex-direction: column;
  min-width: var(--s24);
  padding: var(--s2) var(--s3);
  border-radius: var(--radius-small);
  background: var(--soft);
  color: var(--muted);
  font-size: var(--text-small);
  font-weight: 700;
}

.stats strong {
  font-family: var(--font-title);
  font-size: var(--text-section);
  color: var(--ink);
}

.actions {
  display: flex;
  gap: var(--s3);
}

.actions > * {
  flex: 1;
}
</style>
