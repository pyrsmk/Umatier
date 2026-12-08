<script setup>
defineProps({ title: { type: String, required: true } })
</script>

<template>
  <section class="card">
    <div class="main">
      <div class="text">
        <h1>
          {{ title }}<template v-if="$slots.badge">&nbsp;<span class="badge"><slot name="badge" /></span></template>
        </h1>
        <p v-if="$slots.subtitle" class="kicker"><slot name="subtitle" /></p>
      </div>
      <div v-if="$slots.tools" class="tools"><slot name="tools" /></div>
    </div>
    <div v-if="$slots.side" class="side"><slot name="side" /></div>
    <p v-if="$slots.note" class="note"><slot name="note" /></p>
  </section>
</template>

<style scoped>
.card {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--s2) var(--s4);
  min-height: calc(var(--space) * 50);
  overflow: hidden;
  padding: var(--s4) var(--s5) var(--s4) var(--s6);
  border-radius: var(--radius-small);
  background: var(--card);
}

.card::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: var(--s2);
  background: linear-gradient(
    var(--tier-SS) 0 14.3%,
    var(--tier-S) 14.3% 28.6%,
    var(--tier-A) 28.6% 42.9%,
    var(--tier-B) 42.9% 57.1%,
    var(--tier-C) 57.1% 71.4%,
    var(--tier-D) 71.4% 85.7%,
    var(--tier-E) 85.7% 100%
  );
}

.main {
  grid-area: 1 / 1 / 3 / 2;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--s3);
}

.text {
  display: flex;
  flex-direction: column;
  gap: var(--s1);
}

.kicker {
  display: flex;
  align-items: center;
  gap: var(--s1);
}

.badge {
  display: inline-flex;
  vertical-align: middle;
}

.tools {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2);
}

.side {
  grid-area: 1 / 2;
  align-self: start;
  justify-self: end;
}

.note {
  grid-area: 2 / 2;
  align-self: end;
  justify-self: end;
  color: var(--muted);
  font-size: var(--text-small);
  font-style: italic;
  white-space: nowrap;
}

@media (max-width: 560px) {
  .card {
    align-items: start;
    gap: var(--s3);
    min-height: 0;
  }

  .main {
    display: contents;
  }

  .text {
    grid-area: 1 / 1;
  }

  .side {
    grid-area: 1 / 2;
  }

  .tools {
    grid-area: 2 / 1 / 3 / 3;
  }

  .note {
    grid-area: 3 / 1 / 4 / 3;
  }
}
</style>
