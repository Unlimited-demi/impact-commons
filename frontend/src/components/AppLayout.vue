<template>
  <div class="flex h-screen bg-gray-100 animated-dots">
    <Sidebar @open-create-citizen-modal="showCreateCitizenModal = true" />
    <div class="flex-1 flex flex-col overflow-hidden">
      <main class="flex-1 overflow-x-hidden overflow-y-auto bg-transparent p-8">
        <router-view @citizen-created="handleCitizenCreated" />
      </main>
    </div>
    <CreateCitizenModal :show="showCreateCitizenModal" @close="showCreateCitizenModal = false" @citizen-created="handleCitizenCreated" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import Sidebar from './Sidebar.vue';
import CreateCitizenModal from './CreateCitizenModal.vue';

const showCreateCitizenModal = ref(false);

const handleCitizenCreated = () => {
  // This is a bit of a hack to force the dashboard to refresh.
  // A better solution would be to use a state management library like Pinia.
  window.location.reload();
};
</script>
