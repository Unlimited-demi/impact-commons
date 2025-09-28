<template>
  <div v-if="show" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
    <div class="relative mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
      <div class="text-center">
        <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
          <svg class="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <h3 class="text-lg leading-6 font-medium text-gray-900 mt-4">Proof Sent Successfully!</h3>
        <div class="mt-2 px-7 py-3">
          <p class="text-sm text-gray-500">A copy of the Impact Proof has been sent to the recipient's email address.</p>
          <a :href="previewUrl" target="_blank" class="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-500">Preview Email</a>
        </div>
        <div class="items-center px-4 py-3">
          <button @click="close" class="px-4 py-2 bg-gray-200 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  show: Boolean,
  previewUrl: String,
});

const emit = defineEmits(['close']);

const close = () => {
  emit('close');
};
</script>
