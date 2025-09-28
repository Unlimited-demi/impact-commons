<template>
  <div v-if="show" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
    <div class="relative mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
      <div class="text-center">
        <h3 class="text-lg leading-6 font-medium text-gray-900">Pay Provider</h3>
        <div class="mt-2 px-7 py-3">
          <p class="text-sm text-gray-500 mb-4">You are about to pay the provider for the service: <strong>{{ serviceLog.serviceType }}</strong></p>
          <form @submit.prevent="handlePayment" class="space-y-4">
            <div>
              <label for="amount" class="block text-sm font-medium text-gray-700">Amount (HBAR)</label>
              <input v-model="amount" id="amount" name="amount" type="number" step="0.000001" required
                     class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900">
            </div>
            <div class="items-center px-4 py-3">
              <button type="submit" :disabled="paying" class="px-4 py-2 bg-indigo-500 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:opacity-50">
                <span v-if="paying">Processing Payment...</span>
                <span v-else>Confirm Payment</span>
              </button>
              <button @click="close" type="button" class="mt-2 px-4 py-2 bg-gray-200 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  show: Boolean,
  serviceLog: Object,
});

const emit = defineEmits(['close', 'payment-successful']);

const amount = ref(0);
const paying = ref(false);

const close = () => {
  emit('close');
};

const handlePayment = async () => {
  paying.value = true;
  try {
    const response = await fetch('http://localhost:3000/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: props.serviceLog.userId,
        providerId: '0.0.6890111', // Using hardcoded provider ID as requested
        amount: amount.value,
        currency: 'HBAR',
        serviceLogId: props.serviceLog.id,
      }),
    });

    if (response.ok) {
      const paymentData = await response.json();
      emit('payment-successful', paymentData);
      close();
    } else {
      const errorData = await response.json();
      alert(`Payment failed: ${errorData.error}`);
    }
  } catch (error) {
    console.error('Payment error:', error);
    alert('An error occurred during payment.');
  }
  paying.value = false;
};
</script>