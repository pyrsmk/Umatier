<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppSpinner from '../components/AppSpinner.vue'
import ListCard from '../components/ListCard.vue'
import UmaPortrait from '../components/UmaPortrait.vue'
import { api } from '../api.js'
import { isVisible, nameOf, visibleIn } from '../catalog.js'
import { monthYear } from '../format.js'
import { profilePath, rankingPath } from '../links.js'
import { me, signOut } from '../me.js'
import { placed } from '../tiers.js'

const route = useRoute()
const router = useRouter()
const profile = ref(null)
const rankings = ref(null)
const error = ref('')

const self = computed(() => Boolean(profile.value) && me.profile?.id === profile.value.id)
const umasPlaced = computed(() => rankings.value?.reduce((sum, ranking) => sum + placed(ranking.tiers).length, 0) ?? 0)

watch(
  () => route.params.user,
  (user) => {
    profile.value = null
    rankings.value = null
    api
      .profile(user)
      .then((result) => {
        if (route.path !== profilePath(result.profile)) return router.replace(profilePath(result.profile))
        profile.value = result.profile
      })
      .catch((err) => (error.value = err.message))
    api
      .profileRankings(user)
      .then((result) => (rankings.value = result.rankings))
      .catch(() => (rankings.value = []))
  },
  { immediate: true },
)

function topPick({ list, tiers }) {
  const first = placed(tiers).find((id) => isVisible(id, list))
  return first ? `Top pick: ${nameOf(first)}` : 'Nothing placed yet'
}

async function leave() {
  await signOut()
  router.push('/')
}
</script>

<template>
  <main class="page">
    <template v-if="profile">
      <section class="panel header fade-in">
        <UmaPortrait :id="profile.avatar" size="var(--s24)" :tooltip="false" face class="avatar" />
        <div class="who">
          <h1>{{ profile.name }}</h1>
          <span class="muted">Trainer since {{ monthYear(profile.createdAt) }}</span>
        </div>
        <div v-if="rankings" class="stats fade-in">
          <span><strong>{{ rankings.length }}</strong>lists ranked</span>
          <span><strong>{{ umasPlaced }}</strong>umas placed</span>
        </div>
      </section>
      <div v-if="self" class="actions">
        <AppButton variant="ghost" to="/setup">Edit profile</AppButton>
        <AppButton variant="ghost" @click="leave">Sign out</AppButton>
      </div>
      <h2>Lists ranked</h2>
      <AppSpinner v-if="!rankings" />
      <div v-else class="cards fade-in">
        <ListCard
          v-for="ranking in rankings"
          :key="ranking.list.id"
          :to="rankingPath(ranking.list, profile)"
          :title="ranking.list.title"
          :meta="topPick(ranking)"
          :previews="visibleIn(ranking.list, placed(ranking.tiers))"
          :count="ranking.list.trainers"
        />
      </div>
      <p v-if="rankings && !rankings.length" class="muted fade-in">No list ranked yet.</p>
    </template>
    <p v-else-if="error" class="muted">{{ error }}</p>
  </main>
</template>

<style scoped>
.header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s5);
  padding: var(--s5);
}

.avatar :deep(img) {
  border: 3px solid var(--blue);
}

.who {
  flex: 1 1 calc(var(--s24) * 2);
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--s1);
}

.who h1 {
  font-size: calc(var(--text-page) * 1.2);
}

.stats {
  display: flex;
  gap: var(--s3);
}

.stats span {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: var(--s24);
  padding: var(--s2) var(--s4);
  border-radius: var(--radius-small);
  background: var(--card-2);
  color: var(--muted);
  font-size: var(--text-small);
  letter-spacing: 1px;
  text-transform: uppercase;
}

.stats strong {
  font-family: var(--font-display);
  font-size: var(--text-page);
  line-height: 1;
  color: var(--ink);
}

@media (max-width: 560px) {
  .avatar :deep(img) {
    width: var(--s20);
    height: var(--s20);
  }

  .stats {
    flex-basis: 100%;
  }

  .stats span {
    flex: 1;
  }
}

.actions {
  display: flex;
  gap: var(--s3);
}

.actions > * {
  flex: 1;
}
</style>
