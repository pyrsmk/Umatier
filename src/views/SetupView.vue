<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import PageTitle from '../components/PageTitle.vue'
import SearchField from '../components/SearchField.vue'
import TextField from '../components/TextField.vue'
import UmaPortrait from '../components/UmaPortrait.vue'
import { api } from '../api.js'
import { avatars, nameOf } from '../catalog.js'
import { me, saveMe } from '../me.js'

const NAME = /^[A-Za-z0-9]{3,20}$/

const route = useRoute()
const router = useRouter()
const name = ref(me.profile?.name ?? '')
const avatar = ref(me.profile?.avatar ?? '')
const query = ref('')
const free = ref(null)
const busy = ref(false)
const error = ref('')
let timer = null

const valid = computed(() => NAME.test(name.value))
const choices = computed(() => {
  const words = query.value.toLowerCase().trim()
  return avatars().filter((id) => nameOf(id).toLowerCase().includes(words))
})
const hint = computed(() => {
  if (!name.value) return { tone: 'muted', text: 'Letters and numbers only, no spaces.' }
  if (!valid.value) return { tone: 'error', text: 'Use 3 to 20 letters or numbers, no spaces.' }
  if (free.value === false) return { tone: 'error', text: 'This name is already taken.' }
  if (free.value) return { tone: 'ok', text: 'Available' }
  return { tone: 'muted', text: 'Checking…' }
})
const canSave = computed(() => valid.value && free.value && avatar.value && !busy.value)

watch(
  name,
  (value) => {
    free.value = null
    clearTimeout(timer)
    if (!NAME.test(value)) return
    timer = setTimeout(async () => {
      const available = await api.nameAvailable(value).catch(() => null)
      if (value === name.value) free.value = available
    }, 300)
  },
  { immediate: true },
)

async function save() {
  busy.value = true
  error.value = ''
  try {
    await saveMe({ name: name.value, avatar: avatar.value })
    router.replace(route.query.next ?? '/')
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="page">
    <PageTitle>
      {{ me.profile ? 'Your trainer profile' : 'Create your trainer profile' }}
      <template #subtitle>This is all other trainers will see of you.</template>
    </PageTitle>
    <div class="stack">
      <TextField v-model="name" placeholder="Trainer name">
        <template #after>
          <span v-if="hint.tone === 'ok'" class="ok" role="img" aria-label="Available"><AppIcon name="check" :size="22" /></span>
        </template>
      </TextField>
      <p class="hint" :class="hint.tone">{{ hint.text }}</p>
    </div>
    <section class="panel avatars">
      <div class="head">
        <h2>Pick your avatar</h2>
        <span class="muted">{{ avatar ? nameOf(avatar) : '' }}</span>
      </div>
      <SearchField v-model="query" placeholder="Search an uma" />
      <div class="grid" role="radiogroup" aria-label="Avatar">
        <button v-for="id in choices" :key="id" type="button" role="radio" :aria-checked="avatar === id" :aria-label="nameOf(id)" @click="avatar = id">
          <UmaPortrait :id="id" size="var(--s14)" :tooltip="false" face :selected="avatar === id" />
        </button>
      </div>
    </section>
    <p v-if="error" class="hint error">{{ error }}</p>
    <AppButton :disabled="!canSave" @click="save">{{ me.profile ? 'Save' : 'Start ranking' }}</AppButton>
  </main>
</template>

<style scoped>
.ok {
  display: flex;
  color: var(--ok);
}

.hint {
  font-size: var(--text-small);
  font-weight: 800;
}

.hint.ok {
  color: var(--ok);
}

.hint.error {
  color: var(--danger);
}

.avatars {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
}

.head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--s3);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--s14), 1fr));
  gap: var(--s2);
  justify-items: center;
  max-height: calc(var(--s16) * 5);
  overflow-y: auto;
  padding: var(--s1);
}

.grid button {
  padding: 0;
  border: 0;
  background: transparent;
}
</style>
