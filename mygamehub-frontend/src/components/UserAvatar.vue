<template>
  <div class="user-avatar" :class="sizeClass" :style="{ backgroundColor }">
    {{ firstChar }}
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  username: String,
  size: { type: String, default: 'default' }
})

const firstChar = computed(() => {
  return props.username?.charAt(0)?.toUpperCase() || '?'
})

const backgroundColor = computed(() => {
  const colors = [
    '#e53935', '#d81b60', '#8e24aa', '#5e35b1', '#3949ab',
    '#1e88e5', '#039be5', '#00acc1', '#00897b', '#43a047',
    '#7cb342', '#c0ca33', '#fdd835', '#ffb300', '#fb8c00',
    '#f4511e', '#6d4c41', '#757575', '#546e7a'
  ]
  let hash = 0
  for (let i = 0; i < (props.username?.length || 0); i++) {
    hash = props.username.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
})

const sizeClass = computed(() => {
  return props.size === 'large' ? 'avatar-large' : 'avatar-default'
})
</script>

<style scoped>
.user-avatar {
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: bold;
  user-select: none;
}
.avatar-default {
  width: 32px;
  height: 32px;
  font-size: 14px;
}
.avatar-large {
  width: 64px;
  height: 64px;
  font-size: 28px;
}
</style>
