<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/AppButton.vue'
import AppIcon from '../components/AppIcon.vue'
import AppSpinner from '../components/AppSpinner.vue'
import PageTitle from '../components/PageTitle.vue'
import SearchField from '../components/SearchField.vue'
import TextField from '../components/TextField.vue'
import UmaPortrait from '../components/UmaPortrait.vue'
import { useApi } from '../api.js'
import { avatars, labelOf } from '../catalog.js'
import { HOME, useHead } from '../page.js'
import { useSession } from '../session.js'

const NAME = /^[A-Za-z0-9]{3,20}$/
const CHECK_DELAY = 750
const CHECK_SHOWN = 2500
const isOther = (id) => id.endsWith('-other')
const byLabel = (a, b) => isOther(a) - isOther(b) || labelOf(a).localeCompare(labelOf(b))

const route = useRoute()
const router = useRouter()
const api = useApi()
const me = useSession().state
const name = ref(me.profile?.name ?? '')
const avatar = ref(me.profile?.avatar ?? '')
const query = ref('')
const free = ref(null)
const confirmed = ref(false)
const checking = ref(false)
const field = ref(null)
const grid = ref(null)
const busy = ref(false)
const error = ref('')
let timer = null
let confirmTimer = null

const valid = computed(() => NAME.test(name.value))
const choices = computed(() => {
  const words = query.value.toLowerCase().trim()
  const ids = avatars()
  if (me.profile && !ids.includes(me.profile.avatar)) ids.push(me.profile.avatar)
  return ids.sort(byLabel).filter((id) => labelOf(id).toLowerCase().includes(words))
})
const hint = computed(() => {
  if (!name.value) return { tone: 'muted', text: 'Letters and numbers only, no spaces.' }
  if (!valid.value) return { tone: 'error', text: 'Use 3 to 20 letters or numbers, no spaces.' }
  if (free.value === false) return { tone: 'error', text: 'This name is already taken.' }
  return null
})
const canSave = computed(() => valid.value && free.value && avatar.value && !busy.value)

watch(
  name,
  (value) => {
    free.value = null
    confirmed.value = false
    clearTimeout(timer)
    clearTimeout(confirmTimer)
    if (value === me.profile?.name) return (free.value = true)
    if (!NAME.test(value)) return
    timer = setTimeout(async () => {
      const refocus = field.value?.focused()
      checking.value = true
      const available = await api.nameAvailable(value).catch(() => null)
      checking.value = false
      if (refocus) nextTick(() => field.value?.focus())
      if (value !== name.value) return
      free.value = available
      if (!available) return
      confirmed.value = true
      confirmTimer = setTimeout(() => (confirmed.value = false), CHECK_SHOWN)
    }, CHECK_DELAY)
  },
  { immediate: true },
)

onMounted(async () => {
  await nextTick()
  const chosen = grid.value?.querySelector('[aria-checked="true"]')
  if (chosen) grid.value.scrollTop = chosen.offsetTop - (grid.value.clientHeight - chosen.offsetHeight) / 2
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  clearTimeout(confirmTimer)
})

useHead(() => ({ ...HOME, title: 'Trainer profile · Umatier', path: '/setup' }))

async function save() {
  busy.value = true
  error.value = ''
  try {
    me.profile = (await api.saveMe({ name: name.value, avatar: avatar.value })).profile
    router.replace(route.query.next ?? '/')
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="page setup">
    <PageTitle>
      {{ me.profile ? 'Your trainer profile' : 'Create your trainer profile' }}
      <template #subtitle>This is all other trainers will see of you.</template>
    </PageTitle>
    <div class="form">
      <div class="stack">
        <TextField ref="field" v-model="name" placeholder="Trainer name" :disabled="checking">
          <template #after>
            <AppSpinner v-if="checking" inline size="var(--s5)" />
            <Transition name="fade">
              <span v-if="confirmed" class="ok" role="img" aria-label="Available"><AppIcon name="check" :size="22" /></span>
            </Transition>
          </template>
        </TextField>
        <p v-if="hint" class="hint" :class="hint.tone">{{ hint.text }}</p>
      </div>
      <section class="panel avatars">
        <h2>Pick your avatar</h2>
        <SearchField v-model="query" placeholder="Search an uma" />
        <div ref="grid" class="grid" role="radiogroup" aria-label="Avatar">
          <button v-for="id in choices" :key="id" type="button" role="radio" :aria-checked="avatar === id" :aria-label="labelOf(id)" @click="avatar = id">
            <UmaPortrait :id="id" size="var(--s14)" face :selected="avatar === id" named />
          </button>
        </div>
      </section>
    </div>
    <p v-if="error" class="hint error">{{ error }}</p>
    <AppButton :disabled="!canSave" @click="save">{{ me.profile ? 'Save' : 'Start ranking' }}</AppButton>
  </main>
</template>

<style scoped>
.setup {
  gap: var(--s10);
  padding-top: var(--s10);
}

.form {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
}

.ok {
  display: flex;
  color: var(--ok);
}

.hint {
  font-size: var(--text-small);
  font-weight: 800;
}

.hint.error {
  color: var(--danger);
}

.avatars {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
}

.grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--s14), 1fr));
  gap: var(--s2);
  justify-items: center;
  max-height: calc(var(--s16) * 5);
  overflow-y: auto;
  padding: var(--s1);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.grid button {
  padding: 0;
  border: 0;
  background: transparent;
}

@media (max-width: 560px) {
  .setup {
    gap: var(--s4);
    padding-top: var(--s6);
  }
}
</style>
