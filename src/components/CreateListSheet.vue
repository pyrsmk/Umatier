<script setup>
import { computed, ref, watch } from 'vue'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import GroupButton from './GroupButton.vue'
import TextField from './TextField.vue'
import UmaPortrait from './UmaPortrait.vue'
import { api } from '../api.js'
import { groups as allGroups, coveredBy } from '../catalog.js'
import { online } from '../network.js'

const props = defineProps({
  open: Boolean,
  title: { type: String, default: '' },
})
const emit = defineEmits(['close', 'created'])

const OTHERS = ['2001-other', '9001-other', '9002-other']

const name = ref('')
const groups = ref(['uniform'])
const others = ref(false)
const free = ref(null)
const busy = ref(false)
const error = ref('')
let check = null

const covered = computed(() => new Set(groups.value.flatMap(coveredBy)))
const picked = computed(() => groups.value.filter((id) => !covered.value.has(id)))

const canCreate = computed(() => online.value && name.value.trim() && picked.value.length && free.value !== false && !busy.value)

watch(
  () => props.open,
  (open) => {
    if (!open) return
    name.value = props.title
    groups.value = ['uniform']
    others.value = false
    error.value = ''
  },
)

watch(name, (value) => {
  free.value = null
  clearTimeout(check)
  if (!value.trim()) return
  check = setTimeout(async () => {
    const { exact } = await api.lists({ q: value }).catch(() => ({ exact: undefined }))
    if (exact !== undefined && value === name.value) free.value = !exact
  }, 300)
})

function toggle(id) {
  groups.value = groups.value.includes(id) ? groups.value.filter((g) => g !== id) : [...groups.value, id]
}

async function create() {
  busy.value = true
  error.value = ''
  try {
    const { id } = await api.createList({ title: name.value, groups: picked.value, others: others.value })
    emit('created', id)
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <BottomSheet :open="open" title="New list" centered @close="emit('close')">
    <TextField v-model="name" placeholder="List name">
      <template #after>
        <span v-if="free === true" class="free" role="img" aria-label="This name is free"><AppIcon name="check" :size="22" /></span>
        <span v-else-if="free === false" class="taken" role="img" aria-label="This name is taken"><AppIcon name="close" :size="22" /></span>
      </template>
    </TextField>
    <div class="groups">
      <GroupButton v-for="group in allGroups" :key="group.id" :group="group" :pressed="picked.includes(group.id)" :disabled="covered.has(group.id)" @toggle="toggle(group.id)" />
    </div>
    <label class="others">
      <input v-model="others" type="checkbox" />
      <span class="text">
        <strong>Include other characters</strong>
        <span class="muted">Trainers, staff and rivals</span>
      </span>
      <span class="faces">
        <UmaPortrait v-for="id in OTHERS" :id="id" :key="id" size="var(--s16)" :tooltip="false" />
      </span>
    </label>
    <p v-if="error" class="error">{{ error }}</p>
    <template #footer>
      <AppButton variant="ghost" class="cancel" @click="emit('close')">Cancel</AppButton>
      <AppButton class="create" :disabled="!canCreate" @click="create">Create list</AppButton>
    </template>
  </BottomSheet>
</template>

<style scoped>
.free {
  display: flex;
  color: var(--ok);
}

.taken {
  display: flex;
  color: var(--pink-strong);
}

.groups {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(calc(var(--s12) * 3), 1fr));
  gap: var(--s2);
  overflow-y: auto;
  padding-top: var(--s2);
}

.others {
  display: flex;
  align-items: center;
  gap: var(--s3);
  padding: var(--s2) var(--s3);
  border-radius: var(--radius-small);
  background: var(--soft);
}

.others input {
  flex: none;
  width: var(--s5);
  height: var(--s5);
  margin: 0;
  accent-color: var(--blue);
}

.text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  font-size: var(--text-small);
}

.text strong {
  font-size: var(--text-body);
}

.faces {
  display: flex;
}

.faces > * + * {
  margin-left: calc(var(--s6) * -1);
}

.error {
  color: var(--pink-strong);
  font-weight: 800;
}

.cancel {
  flex: 1;
}

.create {
  flex: 2;
}
</style>
