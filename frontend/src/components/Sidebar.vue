<template>
  <div class="w-64 bg-gray-800 text-white p-4 flex flex-col">
    <h2 class="text-2xl font-bold mb-8">Impact Commons</h2>
    <nav class="flex-1">
      <ul>
        <li class="mb-4">
          <router-link to="/app/dashboard" class="flex items-center p-2 rounded-md" :class="{ 'bg-gray-700': $route.name === 'Dashboard' }">
            <svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            Dashboard
          </router-link>
        </li>
        <li class="mb-4">
          <button @click="$emit('open-create-citizen-modal')" class="w-full flex items-center p-2 rounded-md text-left hover:bg-gray-700">
            <svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            Create Citizen
          </button>
        </li>
      </ul>
    </nav>
    <div>
      <button @click="logout" class="w-full flex items-center p-2 rounded-md text-left hover:bg-red-700">
        <svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
        Logout
      </button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const logout = () => {
  localStorage.removeItem('user');
  router.push({ name: 'Login' });
};
</script>
