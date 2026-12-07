<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import CountChip from '../components/CountChip.vue'
import PageTitle from '../components/PageTitle.vue'
import TierBoard from '../components/TierBoard.vue'
import { api } from '../api.js'
import { communityTiers } from '../tiers.js'

const route = useRoute()
const id = route.params.id
const list = ref(null)
const scores = ref([])
const mine = ref(null)
const error = ref('')

const tiers = computed(() => communityTiers(scores.value))
const scoreOf = computed(() => Object.fromEntries(scores.value.map(({ id, score }) => [id, score])))

api
  .list(id)
  .then((data) => {
    list.value = data.list
    scores.value = data.scores
    mine.value = data.mine
  })
  .catch((err) => (error.value = err.message))
</script>

<template>
  <main class="page">
    <template v-if="list">
      <PageTitle>
        {{ list.title }}
        <template #aside><CountChip :count="list.trainers" :to="`/l/${id}/trainers`" /></template>
      </PageTitle>
      <TierBoard :tiers="tiers" :scores="scoreOf" />
      <p v-if="!scores.length" class="muted">Nobody has placed an uma yet. Be the first!</p>
      <AppButton class="cta" :to="`/l/${id}/edit`"><AppIcon name="edit" />{{ mine ? 'Edit my ranking' : 'Rank it yourself' }}</AppButton>
    </template>
    <p v-else-if="error" class="muted">{{ error }}</p>
  </main>
</template>

<style scoped>
.cta {
  position: fixed;
  right: max(var(--s4), calc((100vw - var(--column)) / 2 + var(--s4)));
  bottom: calc(var(--menu-height) + var(--s4));
  z-index: 5;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
}
</style>
