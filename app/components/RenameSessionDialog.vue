<template>
  <dialog
    ref="dialogRef"
    class="modal-backdrop"
    @close="$emit('close')"
    @cancel.prevent
    @click.self="dialogRef?.close()"
  >
    <div class="modal">
      <header class="modal-header">
        <div class="modal-title">Rename Session</div>
        <button type="button" class="modal-close-button" @click="dialogRef?.close()">
          <Icon icon="lucide:x" :width="14" :height="14" />
        </button>
      </header>
      <div class="modal-body">
        <input
          ref="inputRef"
          v-model="newTitle"
          type="text"
          class="rename-input"
          placeholder="Session name"
          @keydown.enter="save"
          @keydown.escape="dialogRef?.close()"
        />
      </div>
      <div class="modal-actions">
        <button type="button" class="action-btn action-cancel" @click="dialogRef?.close()">
          Cancel
        </button>
        <button type="button" class="action-btn action-save" :disabled="!canSave" @click="save">
          Save
        </button>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { Icon } from '@iconify/vue';

const props = defineProps<{
  open: boolean;
  sessionId: string;
  currentTitle: string;
}>();

const emit = defineEmits<{
  (event: 'close'): void;
  (event: 'save', payload: { sessionId: string; title: string }): void;
}>();

const dialogRef = ref<HTMLDialogElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const newTitle = ref('');

const canSave = computed(() => newTitle.value.trim().length > 0);

function save() {
  if (!canSave.value) return;
  emit('save', { sessionId: props.sessionId, title: newTitle.value.trim() });
}

watch(
  () => props.open,
  (open) => {
    const el = dialogRef.value;
    if (!el) return;
    if (open) {
      newTitle.value = props.currentTitle;
      if (!el.open) el.showModal();
      nextTick(() => {
        inputRef.value?.focus();
        inputRef.value?.select();
      });
    } else if (el.open) {
      el.close();
    }
  },
);
</script>

<style scoped>
.modal-backdrop {
  border: none;
  padding: 0;
  margin: 0;
  background: transparent;
  color: inherit;
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-backdrop:not([open]) {
  display: none;
}

.modal-backdrop::backdrop {
  background: rgba(2, 6, 23, 0.65);
}

.modal {
  width: min(380px, 90vw);
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: rgba(15, 23, 42, 0.98);
  border: 1px solid #334155;
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(2, 6, 23, 0.45);
  color: #e2e8f0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.modal-title {
  font-size: 14px;
  font-weight: 600;
}

.modal-close-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid #334155;
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
}

.modal-close-button:hover {
  background: #1e293b;
  color: #e2e8f0;
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rename-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #334155;
  border-radius: 8px;
  background: rgba(2, 6, 23, 0.6);
  color: #e2e8f0;
  font-size: 13px;
  font-family: inherit;
  outline: none;
  box-sizing: border-box;
}

.rename-input:focus {
  border-color: rgba(96, 165, 250, 0.6);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.action-btn {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  border: 1px solid #334155;
}

.action-cancel {
  background: transparent;
  color: #94a3b8;
}

.action-cancel:hover {
  background: #1e293b;
  color: #e2e8f0;
}

.action-save {
  background: rgba(30, 64, 175, 0.45);
  color: #e2e8f0;
  border-color: rgba(96, 165, 250, 0.6);
}

.action-save:hover {
  background: rgba(30, 64, 175, 0.65);
}

.action-save:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
