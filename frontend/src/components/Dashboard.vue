<template>
  <div class="max-w-7xl mx-auto">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Welcome back, {{ userName }}!</h1>
      <p class="text-gray-600">Managing the Impact Commons for {{ ngoName }}</p>
    </div>

    <!-- Data Visualization -->
    <div class="mb-8 bg-white p-6 rounded-lg shadow-md">
      <h2 class="text-xl font-bold mb-4 text-gray-800">Impact Overview</h2>
      <div class="h-64">
        <ImpactChart :service-logs="serviceLogs" />
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Log a Service Form -->
      <div class="lg:col-span-1 bg-white p-6 rounded-lg shadow-md">
        <h2 class="text-xl font-bold mb-4 text-gray-800">Log a New Service</h2>
        <form @submit.prevent="logService" class="space-y-6">
          <div>
            <label for="citizen" class="block text-sm font-medium text-gray-700">Citizen</label>
            <select v-model="selectedCitizen" id="citizen" required class="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-gray-900 bg-white">
              <option v-for="citizen in citizens" :key="citizen.id" :value="citizen.id">{{ citizen.name }}</option>
            </select>
          </div>
          <div>
            <label for="serviceType" class="block text-sm font-medium text-gray-700">Service Type</label>
            <input v-model="serviceType" id="serviceType" type="text" required class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900">
          </div>
          <div>
            <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
            <textarea v-model="description" id="description" rows="3" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900"></textarea>
          </div>
          <button type="submit" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Log Event</button>
        </form>
      </div>

      <!-- Impact Feed -->
      <div class="lg:col-span-2">
        <h2 class="text-xl font-bold mb-4 text-gray-800">Impact Feed</h2>
        <div v-if="serviceLogs.length === 0" class="bg-white p-6 rounded-lg shadow-md text-center text-gray-500">
          No service logs yet.
        </div>
        <div v-else class="space-y-4">
          <div v-for="log in serviceLogs" :key="log.id" class="bg-white p-4 rounded-lg shadow-md">
            <div class="flex justify-between items-start">
              <div>
                <p class="font-semibold text-lg text-gray-800">{{ log.serviceType }}</p>
                <p class="text-sm text-gray-600">For: {{ log.user.name }}</p>
                <p v-if="log.nftProof" class="text-sm text-gray-600">Token ID: {{ log.nftProof.tokenId }}</p>
                <p class="text-xs text-gray-500">{{ useTimeAgo(new Date(log.timestamp)).value }}</p>
              </div>
              <div class="flex items-center space-x-2">
                <div v-if="log.nftProof" class="text-sm font-bold text-green-600">Proof Minted</div>
                <button v-else @click="mintNFT(log.id)" class="px-3 py-1 text-sm font-semibold text-white bg-blue-500 rounded-md hover:bg-blue-600">Mint Proof</button>
                
                <button @click="openPaymentModal(log)" :disabled="!log.nftProof || log.paymentStatus === 'PAID'" :class="log.paymentStatus === 'PAID' ? 'bg-green-500' : 'bg-gray-500'" class="px-3 py-1 text-sm font-semibold text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
                  <span v-if="log.paymentStatus === 'PAID'">Paid</span>
                  <span v-else>Pay Provider</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Payments -->
    <div class="mt-8 bg-white p-6 rounded-lg shadow-md">
        <h2 class="text-xl font-bold mb-4 text-gray-800">Recent Payments</h2>
        <div v-if="payments.length === 0" class="text-center text-gray-500">No payments yet.</div>
        <ul v-else class="space-y-2">
            <li v-for="payment in payments" :key="payment.id" class="flex justify-between items-center p-2 border-b">
                <div>
                    <p class="font-semibold">{{ payment.amount }} HBAR</p>
                    <p class="text-sm text-gray-600">To: {{ getProviderName(payment.providerId) }}</p>
                </div>
                <p class="text-xs text-gray-500">{{ useTimeAgo(new Date(payment.createdAt)).value }}</p>
            </li>
        </ul>
    </div>

    <NftModal :show="showNftModal" :service-log-id="selectedServiceLogId" :metadata="selectedNftMetadata" :hedera-status="hederaStatus" @close="showNftModal = false" @proof-sent="handleProofSent" />
    <ProofSentModal :show="showProofSentModal" :preview-url="proofSentPreviewUrl" @close="showProofSentModal = false" />
    <PaymentModal :show="showPaymentModal" :service-log="selectedServiceLogForPayment" :provider="provider" @close="showPaymentModal = false" @payment-successful="handlePaymentSuccessful" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useTimeAgo, useClipboard } from '@vueuse/core';
import NftModal from './NftModal.vue';
import ProofSentModal from './ProofSentModal.vue';
import PaymentModal from './PaymentModal.vue';
import ImpactChart from './ImpactChart.vue';

const { copy, copied } = useClipboard();

const userName = ref('Administrator');
const ngoName = ref('Impact for Good');
const citizens = ref([]);
const provider = ref(null);
const selectedCitizen = ref('');
const serviceType = ref('');
const description = ref('');
const serviceLogs = ref([]);
const payments = ref([]);

const showNftModal = ref(false);
const selectedServiceLogId = ref(null);
const selectedNftMetadata = ref({});
const hederaStatus = ref('');

const showProofSentModal = ref(false);
const proofSentPreviewUrl = ref('');

const showPaymentModal = ref(false);
const selectedServiceLogForPayment = ref(null);

const ngoNames = ['Impact for Good', 'Hope Foundation', 'Change Makers', 'Better World NGO'];

import { getImpactData, getAllUsers, logService as apiLogService } from '../services/api';

const fetchUsers = async () => {
  try {
    const users = await getAllUsers();
    citizens.value = users.filter(user => user.role === 'CITIZEN');
    provider.value = users.find(user => user.role === 'PROVIDER');
  } catch (error) {
    console.error('Failed to fetch users:', error);
  }
};

import { getAllEvents, getAllPayments } from '../services/api';

const fetchServiceLogsAndPayments = async () => {
  try {
    const users = await getAllUsers();
    const impactPromises = users.map(user => getImpactData(user.id));
    const impactResults = await Promise.all(impactPromises);

    const allLogs = [];
    const allPayments = [];

    impactResults.forEach((impactData, index) => {
      if (!impactData) return;
      const user = users[index];
      if (impactData.serviceLogs) {
        allLogs.push(...impactData.serviceLogs.map(log => ({...log, user: {name: user.name}})));
      }
      if (impactData.payments) {
        allPayments.push(...impactData.payments);
      }
    });

    serviceLogs.value = allLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    payments.value = allPayments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  } catch (error) {
    console.error('Failed to fetch service logs and payments:', error);
  }
};

const logService = async () => {
  if (!selectedCitizen.value || !serviceType.value) {
    addToast('Please select a citizen and enter a service type.', 'error');
    return;
  }
  try {
    await apiLogService(selectedCitizen.value, serviceType.value, description.value);
    addToast('Service logged successfully!', 'success');
    selectedCitizen.value = '';
    serviceType.value = '';
    description.value = '';
    fetchServiceLogsAndPayments(); // Refresh data
  } catch (error) {
    console.error('Failed to log service:', error);
    addToast('Failed to log service.', 'error');
  }
};

import { mintNFT as apiMintNFT } from '../services/api';

import { getMetadata } from '../services/api';

import { useToast } from '../services/useToast';

const { addToast } = useToast();

const mintNFT = async (serviceLogId) => {
  try {
    const mintResult = await apiMintNFT(serviceLogId);
    const metadata = await getMetadata(serviceLogId);

    selectedServiceLogId.value = serviceLogId;
    selectedNftMetadata.value = metadata;
    hederaStatus.value = mintResult.hederaStatus;
    showNftModal.value = true;

    fetchServiceLogsAndPayments(); // Refresh the main dashboard data
    addToast('NFT minted successfully!', 'success');
  } catch (error) {
    console.error('Failed to mint NFT:', error);
    addToast('Failed to mint NFT.', 'error');
  }
};

const handleProofSent = (previewUrl) => {
  showNftModal.value = false;
  proofSentPreviewUrl.value = previewUrl;
  showProofSentModal.value = true;
};

const openPaymentModal = (log) => {
  selectedServiceLogForPayment.value = log;
  showPaymentModal.value = true;
};

const handlePaymentSuccessful = (paymentData) => {
  fetchServiceLogsAndPayments();
};

const getProviderName = (providerId) => {
    if (provider.value && provider.value.id === providerId) {
        return provider.value.name;
    }
    return 'Unknown Provider';
}

const hasFetched = ref(false);

onMounted(() => {
  if (!hasFetched.value) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.name) {
      userName.value = user.name;
    }
    ngoName.value = ngoNames[Math.floor(Math.random() * ngoNames.length)];
    fetchUsers();
    fetchServiceLogsAndPayments();
    hasFetched.value = true;
  }
});
</script>

<style>
.animated-dots {
    background-image: radial-gradient(circle, rgba(0, 0, 0, 0.1) 1px, transparent 1px);
    background-size: 20px 20px;
    animation: move-dots 20s linear infinite;
}

@keyframes move-dots {
    from { background-position: 0 0; }
    to { background-position: 400px 400px; }
}
</style>