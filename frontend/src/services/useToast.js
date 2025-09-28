
import { ref, readonly } from 'vue';

const toasts = ref([]);

let nextId = 0;

const addToast = (message, type = 'info', duration = 3000) => {
  const id = nextId++;
  toasts.value.push({ id, message, type });
  setTimeout(() => removeToast(id), duration);
};

const removeToast = (id) => {
  toasts.value = toasts.value.filter(toast => toast.id !== id);
};

export function useToast() {
  return {
    toasts: readonly(toasts),
    addToast,
    removeToast,
  };
}
