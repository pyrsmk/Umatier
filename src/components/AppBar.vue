<script setup>
import { useRoute } from 'vue-router'
import AppLogo from './AppLogo.vue'
import { signedIn } from '../auth.js'
import { faceOf } from '../catalog.js'
import { profilePath } from '../links.js'
import { me } from '../me.js'
import { askSignIn } from '../signin.js'

const route = useRoute()
</script>

<template>
  <header class="bar">
    <div class="content">
      <AppLogo />
      <RouterLink v-if="me.profile" :to="profilePath(me.profile)" class="avatar" aria-label="Your profile">
        <img :src="faceOf(me.profile.avatar)" alt="" />
      </RouterLink>
      <button v-else-if="!signedIn" type="button" class="sign-in" @click="askSignIn(route.fullPath)">Sign in</button>
    </div>
  </header>
</template>

<style scoped>
.bar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--blue);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
}

.content {
  display: flex;
  align-items: center;
  gap: var(--s2);
  max-width: var(--column);
  height: var(--bar-height);
  margin: 0 auto;
  padding: 0 var(--s3) 0 var(--s4);
}

.content > :first-child {
  flex: 1;
}

.avatar {
  flex: none;
  width: var(--s10);
  height: var(--s10);
  overflow: hidden;
  border: 2px solid #ffffff;
  border-radius: 50%;
  background: var(--card-2);
}

.avatar img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sign-in {
  flex: none;
  display: inline-flex;
  align-items: center;
  height: var(--s10);
  padding: 0 var(--s3);
  border: 2px solid #ffffff;
  border-radius: 999px;
  background: transparent;
  color: #ffffff;
  font-family: var(--font-round);
  font-size: var(--text-small);
  font-weight: 800;
  text-decoration: none;
}
</style>
