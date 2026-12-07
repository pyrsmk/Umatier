<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import TierBoard from '../components/TierBoard.vue'
import UmaPortrait from '../components/UmaPortrait.vue'
import { api } from '../api.js'
import { ago } from '../format.js'
import { me } from '../me.js'
import { toast } from '../toast.js'

const route = useRoute()
const { id, user } = route.params
const ranking = ref(null)
const error = ref('')

api
  .ranking(id, user)
  .then((data) => (ranking.value = data))
  .catch((err) => (error.value = err.message))

async function share() {
  await navigator.clipboard.writeText(window.location.href)
  toast('Link copied to clipboard')
}
</script>

<template>
  <main class="page">
    <template v-if="ranking">
      <section class="panel owner">
        <UmaPortrait :id="ranking.profile.avatar" size="var(--s14)" :tooltip="false" />
        <div class="who">
          <RouterLink :to="`/u/${user}`" class="name">{{ ranking.profile.name }}</RouterLink>
          <span class="muted">ranked <strong>{{ ranking.list.title }}</strong> · {{ ago(ranking.updatedAt) }}</span>
        </div>
        <AppButton class="share" @click="share"><AppIcon name="link" :size="18" />Share</AppButton>
      </section>
      <TierBoard :tiers="ranking.tiers" />
      <div class="actions">
        <AppButton variant="ghost" :to="`/l/${id}`">Community vote</AppButton>
        <AppButton :to="`/l/${id}/edit`">{{ me.profile?.id === user ? 'Edit my ranking' : 'Rank it yourself' }}</AppButton>
      </div>
    </template>
    <p v-else-if="error" class="muted">{{ error }}</p>
  </main>
</template>

<style scoped>
.owner {
  display: flex;
  align-items: center;
  gap: var(--s3);
  padding: var(--s3);
}

.who {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  font-size: var(--text-small);
}

.name {
  font-family: var(--font-title);
  font-size: var(--text-section);
  font-weight: 800;
  text-decoration: none;
}

.share {
  flex: none;
  padding: 0 var(--s4);
  font-size: var(--text-body);
}

.actions {
  display: flex;
  gap: var(--s3);
}

.actions > * {
  flex: 1;
}
</style>
