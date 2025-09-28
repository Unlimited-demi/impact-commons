<template>
  <div id="app" class="bg-gray-100 min-h-screen">
    <!-- <Navbar /> -->
    <router-view />
    <Toast />
  </div>
</template>

<script setup>
import Navbar from './components/Navbar.vue';
import Toast from './components/Toast.vue';
</script>

<style>
/* Global styles can go here */
</style>
