<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import AppSpinner from '../components/AppSpinner.vue'
import ListCard from '../components/ListCard.vue'
import UmaPortrait from '../components/UmaPortrait.vue'
import { useApi } from '../api.js'
import { faceOf, groupsLabel, visibleIn } from '../catalog.js'
import { enumerate, monthYear, plural } from '../format.js'
import { profilePath, rankingPath } from '../links.js'
import { useCanonical, useHead } from '../page.js'
import { useSession } from '../session.js'
import { placed } from '../tiers.js'

const route = useRoute()
const router = useRouter()
const api = useApi()
const session = useSession()
const me = session.state
const canonical = useCanonical()
const profile = ref(null)
const rankings = ref(null)
const error = ref('')

const self = computed(() => Boolean(profile.value) && me.profile?.id === profile.value.id)
const umasPlaced = computed(() => rankings.value?.reduce((sum, ranking) => sum + placed(ranking.tiers).length, 0) ?? 0)

useHead(() => {
  if (!profile.value) return null
  const { name } = profile.value
  const followed = [...rankings.value].sort((a, b) => b.list.trainers - a.list.trainers).slice(0, 2)
  return {
    title: `${name} · Umatier`,
    description: [
      `${name}’s Umamusume tier lists on Umatier: ${plural(rankings.value.length, 'list')} ranked, ${plural(umasPlaced.value, 'uma')} placed.`,
      followed.length ? `Including ${enumerate(followed.map(({ list }) => `“${list.title}”`))}.` : null,
    ]
      .filter(Boolean)
      .join(' '),
    path: profilePath(profile.value),
    breadcrumb: [{ name, path: profilePath(profile.value) }],
    person: { ...profile.value, image: faceOf(profile.value.avatar) },
  }
})

async function leave() {
  await session.signOut()
  router.push('/')
}

await Promise.all([
  api
    .profile(route.params.user)
    .then((result) => {
      profile.value = result.profile
      canonical(profilePath(result.profile))
    })
    .catch((err) => (error.value = err.message)),
  api
    .profileRankings(route.params.user)
    .then((result) => (rankings.value = result.rankings))
    .catch(() => (rankings.value = [])),
])
</script>

<template>
  <main class="page profile">
    <template v-if="profile">
      <section class="panel header fade-in">
        <UmaPortrait :id="profile.avatar" size="var(--s24)" face class="avatar" />
        <div class="who">
          <div class="name">
            <h1>{{ profile.name }}</h1>
            <RouterLink v-if="self" to="/setup" class="edit" aria-label="Edit profile"><AppIcon name="edit" :size="20" /></RouterLink>
          </div>
          <span class="muted">Trainer since {{ monthYear(profile.createdAt) }}</span>
        </div>
        <div v-if="rankings" class="stats fade-in">
          <span><strong>{{ rankings.length }}</strong>lists ranked</span>
          <span><strong>{{ umasPlaced }}</strong>umas placed</span>
        </div>
      </section>
      <section class="section">
        <h2>Lists ranked</h2>
        <AppSpinner v-if="!rankings" />
        <div v-else class="cards fade-in">
          <ListCard
            v-for="ranking in rankings"
            :key="ranking.list.id"
            :to="rankingPath(ranking.list, profile)"
            :title="ranking.list.title"
            :meta="groupsLabel(ranking.list)"
            meta-icon="outfit"
            :previews="visibleIn(ranking.list, ranking.list.top)"
            :count="ranking.list.trainers"
          />
        </div>
        <p v-if="rankings && !rankings.length" class="muted fade-in">No list ranked yet.</p>
      </section>
      <AppButton v-if="self" variant="ghost" class="sign-out" @click="leave">Sign out</AppButton>
    </template>
    <p v-else-if="error" class="muted">{{ error }}</p>
  </main>
</template>

<style scoped>
.profile {
  gap: var(--s10);
  padding-top: var(--s10);
}

.section {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
}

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

.name {
  display: flex;
  align-items: center;
  gap: var(--s2);
  min-width: 0;
}

.edit {
  flex: none;
  display: grid;
  place-items: center;
  width: var(--s10);
  height: var(--s10);
  border-radius: 50%;
  color: var(--muted);
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

@media (hover: hover) {
  .edit:hover {
    background: var(--card-2);
    color: var(--ink);
  }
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
  .profile {
    gap: var(--s4);
    padding-top: var(--s6);
  }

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

.sign-out {
  align-self: center;
}
</style>
