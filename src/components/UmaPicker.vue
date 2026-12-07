<script setup>
import { computed, ref, watch } from 'vue'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'
import BottomSheet from './BottomSheet.vue'
import SearchField from './SearchField.vue'
import UmaPortrait from './UmaPortrait.vue'
import { labelOf, nameOf } from '../catalog.js'

const props = defineProps({
  open: Boolean,
  rank: { type: String, default: '' },
  candidates: { type: Array, required: true },
})
const emit = defineEmits(['close', 'add'])

const query = ref('')
const multi = ref(false)
const selected = ref([])

const shown = computed(() => {
  const words = query.value.toLowerCase().trim()
  return words ? props.candidates.filter((id) => labelOf(id).toLowerCase().includes(words)) : props.candidates
})

watch(
  () => props.open,
  () => {
    query.value = ''
    multi.value = false
    selected.value = []
  },
)

function startMulti(id) {
  multi.value = true
  if (!selected.value.includes(id)) selected.value = [...selected.value, id]
}

function pick(id) {
  if (!multi.value) return emit('add', [id])
  selected.value = selected.value.includes(id) ? selected.value.filter((item) => item !== id) : [...selected.value, id]
}
</script>

<template>
  <BottomSheet :open="open" title="Unranked umas" @close="emit('close')">
    <SearchField v-model="query" placeholder="Search an uma" />
    <div v-if="multi" class="selection">
      <span class="count"><AppIcon name="check" :size="14" />{{ selected.length }} selected</span>
      <button type="button" class="clear" @click="selected = []">Clear</button>
    </div>
    <div class="grid" role="listbox" aria-label="Unranked umas" :aria-multiselectable="multi">
      <button
        v-for="id in shown"
        :key="id"
        v-long-press="() => startMulti(id)"
        type="button"
        role="option"
        class="option"
        :aria-selected="selected.includes(id)"
        @click="pick(id)"
      >
        <UmaPortrait :id="id" size="var(--s16)" :tooltip="false" :selected="selected.includes(id)" />
        <span class="name">{{ nameOf(id) }}</span>
      </button>
      <p v-if="!shown.length" class="empty muted">No unranked uma matches.</p>
    </div>
    <template v-if="multi" #footer>
      <AppButton class="add" :disabled="!selected.length" @click="emit('add', selected)">Add {{ selected.length }} to {{ rank }}</AppButton>
    </template>
  </BottomSheet>
</template>

<style scoped>
.selection {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.count {
  display: inline-flex;
  align-items: center;
  gap: var(--s1);
  padding: var(--s1) var(--s3);
  border-radius: 999px;
  background: var(--blue);
  color: #ffffff;
  font-size: var(--text-small);
  font-weight: 800;
}

.clear {
  height: var(--s8);
  padding: 0 var(--s2);
  border: 0;
  background: transparent;
  font-weight: 800;
  text-decoration: underline;
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--s3) var(--s2);
  min-height: 0;
  overflow-y: auto;
}

.option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s1);
  padding: 0;
  border: 0;
  background: transparent;
  user-select: none;
  -webkit-touch-callout: none;
}

.name {
  max-width: 100%;
  font-size: var(--text-small);
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
}

.empty {
  grid-column: 1 / -1;
  text-align: center;
}

.add {
  flex: 1;
}
</style>
