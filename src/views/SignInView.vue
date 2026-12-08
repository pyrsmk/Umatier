<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import AppLogo from '../components/AppLogo.vue'
import UmaPortrait from '../components/UmaPortrait.vue'
import { client, signInWithGoogle } from '../auth.js'
import { avatars } from '../catalog.js'
import { RANKS } from '../tiers.js'

const route = useRoute()
const error = ref('')
const faces = avatars().slice(0, 12)

async function google() {
  error.value = ''
  if (!client) return (error.value = 'Sign-in is not configured on this server.')
  try {
    await signInWithGoogle(route.query.next ?? '/')
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <main class="signin">
    <div class="mosaic" aria-hidden="true">
      <UmaPortrait v-for="(id, index) in faces" :id="id" :key="id" size="100%" :tooltip="false" :style="{ '--tint': `var(--tier-${RANKS[index % RANKS.length]})` }" />
    </div>
    <div class="brand">
      <AppLogo big />
      <p>Rank every uma, list after list, with the whole community.</p>
    </div>
    <div class="actions">
      <button type="button" class="google" @click="google">
        <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        Continue with Google
      </button>
      <RouterLink to="/" class="browse">Browse lists without an account</RouterLink>
      <p class="muted small">Google only signs you in. Other trainers see the name you pick, never your email.</p>
      <p v-if="error" class="error">{{ error }}</p>
    </div>
  </main>
</template>

<style scoped>
.signin {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s6);
  max-width: var(--column);
  min-height: 100dvh;
  margin: 0 auto;
  padding: var(--s8) var(--s4);
  text-align: center;
}

.mosaic {
  position: relative;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: var(--s2);
  width: 100%;
}

.mosaic::after {
  content: '';
  position: absolute;
  inset: 40% 0 0;
  background: linear-gradient(transparent, var(--bg));
}

.mosaic :deep(img) {
  height: auto;
  aspect-ratio: 1;
}

@media (max-width: 560px) {
  .mosaic {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .mosaic > :nth-child(n + 9) {
    display: none;
  }
}

.brand {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--s3);
  position: relative;
  margin-top: calc(var(--s12) * -1);
}

.brand p {
  color: var(--muted);
  font-family: var(--font-display);
  font-size: var(--text-section);
  font-weight: 800;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  text-wrap: balance;
}

.actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s3);
  width: 100%;
}

.google {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--s3);
  width: 100%;
  max-width: calc(var(--s24) * 4.5);
  min-height: var(--s14);
  border: 0;
  border-radius: 999px;
  background: #ffffff;
  color: #1f1f1f;
  font-family: var(--font-round);
  font-size: var(--text-card);
  font-weight: 800;
}

.browse {
  display: flex;
  align-items: center;
  min-height: var(--s11);
  color: var(--ink);
  font-weight: 600;
  text-underline-offset: 3px;
}

.small {
  max-width: calc(var(--s16) * 5);
  font-size: var(--text-small);
}

.error {
  color: var(--danger);
  font-weight: 800;
}
</style>
