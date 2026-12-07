<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import ListCard from '../components/ListCard.vue'
import PageTitle from '../components/PageTitle.vue'
import SearchField from '../components/SearchField.vue'
import UmaPortrait from '../components/UmaPortrait.vue'
import { api } from '../api.js'
import { candidatesFor, isVisible } from '../catalog.js'
import { me } from '../me.js'
import { pending } from '../outbox.js'
import { placed } from '../tiers.js'

const router = useRouter()
const rankings = ref(null)
const query = ref('')
const error = ref('')

api
  .profile(me.profile.id)
  .then((data) => (rankings.value = data.rankings))
  .catch((err) => (error.value = err.message))

const tiersOf = (ranking) => pending.value[ranking.list.id] ?? ranking.tiers
const progress = (ranking) => `${placed(tiersOf(ranking)).filter(isVisible).length} of ${candidatesFor(ranking.list).length} placed`
const search = () => router.push({ path: '/search', query: { q: query.value } })
</script>

<template>
  <main class="page">
    <PageTitle>
      My lists
      <template #aside><UmaPortrait :id="me.profile.avatar" size="var(--s12)" :tooltip="false" /></template>
    </PageTitle>
    <form @submit.prevent="search"><SearchField v-model="query" placeholder="Find or start a list…" /></form>
    <template v-if="rankings">
      <ListCard
        v-for="ranking in rankings"
        :key="ranking.list.id"
        :to="`/l/${ranking.list.id}/edit`"
        :title="ranking.list.title"
        :meta="progress(ranking)"
        :badge="pending[ranking.list.id] ? 'Waiting to sync' : ''"
        :previews="placed(tiersOf(ranking)).filter(isVisible)"
        :count="ranking.list.trainers"
      />
      <div v-if="!rankings.length" class="panel empty">
        <p class="muted">You haven’t ranked any list yet.</p>
        <AppButton to="/search">Find a list</AppButton>
      </div>
    </template>
    <p v-else-if="error" class="muted">{{ error }}</p>
  </main>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s3);
  text-align: center;
}
</style>
