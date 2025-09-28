<template>
  <Bar :data="chartData" :options="chartOptions" />
</template>

<script setup>
import { computed } from 'vue';
import { Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const props = defineProps({
  serviceLogs: {
    type: Array,
    required: true,
  },
});

const chartData = computed(() => {
  const dailyCounts = props.serviceLogs.reduce((acc, log) => {
    const date = new Date(log.timestamp).toLocaleDateString();
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  const labels = Object.keys(dailyCounts).sort((a, b) => new Date(a) - new Date(b));
  const data = labels.map(label => dailyCounts[label]);

  return {
    labels,
    datasets: [
      {
        label: 'Services Logged',
        backgroundColor: '#4F46E5',
        data,
      },
    ],
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
};
</script>
