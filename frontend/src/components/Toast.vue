
<template>
  <div class="fixed top-4 right-4 z-50 space-y-2">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="p-4 rounded-md shadow-lg text-white"
      :class="toastClasses[toast.type]"
    >
      {{ toast.message }}
    </div>
  </div>
</template>

<script setup>
import { useToast } from '../services/useToast';

const { toasts } = useToast();

const toastClasses = {
  info: 'bg-blue-500',
  success: 'bg-green-500',
  error: 'bg-red-500',
};
</script>
