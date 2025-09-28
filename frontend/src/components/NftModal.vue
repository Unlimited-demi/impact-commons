<template>
  <div v-if="show" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
    <div class="relative mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
      <div class="text-center">
        <h3 class="text-lg leading-6 font-medium text-gray-900">Impact Proof Minted!</h3>
        <div class="mt-2 px-7 py-3">
          <img :src="metadata.image" alt="Impact Proof NFT" class="w-full rounded-lg" />
          <p class="text-sm text-gray-500 mt-4">{{ metadata.name }}</p>
          <div v-if="hederaStatus" class="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Hedera Status: {{ hederaStatus }}
          </div>
        </div>
        <div class="items-center px-4 py-3">
          <button @click="sendProof" :disabled="sending" class="px-4 py-2 bg-green-500 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-300 disabled:opacity-50">
            <span v-if="sending">Sending...</span>
            <span v-else>Send Proof to Recipient</span>
          </button>
          <button @click="close" class="mt-2 px-4 py-2 bg-gray-200 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useClipboard } from '@vueuse/core';

const { copy, copied } = useClipboard();

const props = defineProps({
  show: Boolean,
  serviceLogId: String,
  metadata: Object,
  hederaStatus: String,
});

const emit = defineEmits(['close', 'proof-sent']);

const sending = ref(false);

const close = () => {
  emit('close');
};

import { emailProof as apiEmailProof } from '../services/api';

import { useToast } from '../services/useToast';

const { addToast } = useToast();

const sendProof = async () => {
  sending.value = true;
  try {
    const resData = await apiEmailProof(props.serviceLogId);
    emit('proof-sent', resData.previewUrl);
    addToast(resData.message, 'info');
  } catch (error) {
    console.error('Failed to send proof:', error);
    addToast('An error occurred while sending the proof.', 'error');
  } finally {
    sending.value = false;
  }
};
</script>