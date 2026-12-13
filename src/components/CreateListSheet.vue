<script setup>
import { computed, ref, watch } from 'vue'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import GroupButton from './GroupButton.vue'
import SegmentedToggle from './SegmentedToggle.vue'
import TextField from './TextField.vue'
import UmaPortrait from './UmaPortrait.vue'
import { useApi } from '../api.js'
import { groups as allGroups, coveredBy, otherSamples } from '../catalog.js'
import { online } from '../network.js'

const props = defineProps({
  open: Boolean,
  title: { type: String, default: '' },
})
const emit = defineEmits(['close', 'created'])
const api = useApi()

const SERVERS = [
  { value: false, label: 'Global only' },
  { value: true, label: 'Global + JP' },
]

const name = ref('')
const groups = ref(['uniform'])
const others = ref(false)
const jp = ref(false)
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
    jp.value = false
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
    const { id } = await api.createList({ title: name.value, groups: picked.value, others: others.value, jp: jp.value })
    emit('created', { id, title: name.value })
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <BottomSheet :open="open" title="New list" centered @close="emit('close')">
    <div class="content">
      <TextField v-model="name" placeholder="List name">
        <template #after>
          <span v-if="free === true" class="free" role="img" aria-label="This name is free"><AppIcon name="check" :size="22" /></span>
          <span v-else-if="free === false" class="taken" role="img" aria-label="This name is taken"><AppIcon name="close" :size="22" /></span>
        </template>
      </TextField>
      <div class="option">
        <span class="text">
          <strong>Servers</strong>
          <span class="muted hint">Characters released on</span>
        </span>
        <SegmentedToggle v-model="jp" :options="SERVERS" label="Servers" />
      </div>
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
          <UmaPortrait v-for="id in otherSamples" :id="id" :key="id" size="var(--face)" />
        </span>
      </label>
      <p v-if="error" class="error">{{ error }}</p>
    </div>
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
  color: var(--danger);
}

.content {
  display: contents;
}

.groups {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(calc(var(--s10) * 4), 1fr));
  gap: var(--s2);
  overflow-y: auto;
  margin-right: calc(var(--s2) * -1);
  padding: var(--s2) var(--s2) 0 0;
}

.option,
.others {
  display: flex;
  align-items: center;
  gap: var(--s3);
  padding: var(--s2) var(--s3);
  border-radius: var(--radius-small);
  background: var(--card-2);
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
  color: var(--muted);
}

.text strong {
  color: var(--ink);
  font-size: var(--text-body);
}

.others {
  padding-bottom: 0;
}

.others input,
.others .text {
  margin-bottom: var(--s2);
}

.faces {
  --face: var(--s16);
  align-self: flex-end;
  display: flex;
  padding-top: var(--s1);
}

.faces > * + * {
  margin-left: calc(var(--s5) * -1);
}

.faces :deep(img) {
  border-radius: 0;
  background: transparent;
}

.error {
  color: var(--danger);
  font-weight: 800;
}

.cancel {
  flex: 1;
}

.create {
  flex: 2;
}

@media (max-width: 560px) {
  .content {
    display: flex;
    flex-direction: column;
    gap: var(--s4);
    min-height: 0;
    overflow-y: auto;
    margin-right: calc(var(--s2) * -1);
    padding-right: var(--s2);
  }

  .groups {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    overflow: visible;
    margin-right: 0;
    padding-right: 0;
  }

  .hint {
    display: none;
  }

  .faces {
    --face: var(--s10);
  }
}
</style>
