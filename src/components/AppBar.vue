<script setup>
import AppLogo from './AppLogo.vue'
import ServerToggle from './ServerToggle.vue'
import { signedIn } from '../auth.js'
import { imageOf } from '../catalog.js'
import { me } from '../me.js'
</script>

<template>
  <header class="bar">
    <div class="content">
      <AppLogo />
      <ServerToggle />
      <RouterLink v-if="me.profile" :to="`/u/${me.profile.id}`" class="avatar" aria-label="Your profile">
        <img :src="imageOf(me.profile.avatar)" alt="" />
      </RouterLink>
      <RouterLink v-else-if="!signedIn" to="/signin" class="sign-in">Sign in</RouterLink>
    </div>
  </header>
</template>

<style scoped>
.bar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--bar);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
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
  background: #ffffff;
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
  color: #ffffff;
  font-size: var(--text-small);
  font-weight: 800;
  text-decoration: none;
}
</style>
