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
        <div class="modal-title">Settings</div>
        <button type="button" class="modal-close-button" @click="dialogRef?.close()">
          <Icon icon="lucide:x" :width="14" :height="14" />
        </button>
      </header>
      <div class="modal-body">
        <div class="setting-row">
          <div class="setting-info">
            <div class="setting-label">Enter to send</div>
            <div class="setting-description">
              Send messages by pressing Enter. When off, use Ctrl+Enter.
            </div>
          </div>
          <label class="toggle-switch">
            <input v-model="enterToSend" type="checkbox" class="toggle-input" />
            <span class="toggle-track" />
          </label>
        </div>
        <div class="setting-row">
          <div class="setting-info">
            <div class="setting-label">Show directories in @ autocomplete</div>
            <div class="setting-description">
              Include directory paths alongside files in @ mention suggestions.
            </div>
          </div>
          <label class="toggle-switch">
            <input v-model="showDirectoriesInMention" type="checkbox" class="toggle-input" />
            <span class="toggle-track" />
          </label>
        </div>
        <div class="setting-row">
          <div class="setting-info">
            <div class="setting-label">Alt+Left/Right to switch sessions</div>
            <div class="setting-description">
              Use Alt+Left/Right keys to switch between sessions in the same project.
            </div>
          </div>
          <label class="toggle-switch">
            <input v-model="enableAltSessionSwitch" type="checkbox" class="toggle-input" />
            <span class="toggle-track" />
          </label>
        </div>
        <div class="setting-row">
          <div class="setting-info">
            <div class="setting-label">Alt+Up/Down to switch projects</div>
            <div class="setting-description">
              Use Alt+Arrow keys to switch between different projects.
            </div>
          </div>
          <label class="toggle-switch">
            <input v-model="enableAltProjectSwitch" type="checkbox" class="toggle-input" />
            <span class="toggle-track" />
          </label>
        </div>
        <div class="setting-row">
          <div class="setting-info">
            <div class="setting-label">Maximum displayed threads</div>
            <div class="setting-description">
              Limit conversation threads shown. Set to 0 for no limit.
            </div>
          </div>
          <input
            v-model.number="maxDisplayedThreads"
            type="number"
            class="setting-number-input"
            min="0"
            step="1"
          />
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { Icon } from '@iconify/vue';
import { useSettings } from '../composables/useSettings';

const props = defineProps<{
  open: boolean;
}>();

defineEmits<{
  (event: 'close'): void;
}>();

const dialogRef = ref<HTMLDialogElement | null>(null);
const { enterToSend, showDirectoriesInMention, enableAltSessionSwitch, enableAltProjectSwitch, maxDisplayedThreads } = useSettings();

watch(
  () => props.open,
  (open) => {
    const el = dialogRef.value;
    if (!el) return;
    if (open) {
      if (!el.open) el.showModal();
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
  width: min(480px, 95vw);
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
  gap: 12px;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 12px;
  border: 1px solid #1e293b;
  border-radius: 8px;
  background: rgba(2, 6, 23, 0.45);
}

.setting-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.setting-label {
  font-size: 13px;
  font-weight: 500;
  color: #e2e8f0;
}

.setting-description {
  font-size: 11px;
  color: #64748b;
}

.toggle-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  cursor: pointer;
}

.toggle-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-track {
  width: 36px;
  height: 20px;
  background: #334155;
  border-radius: 10px;
  position: relative;
  transition: background 0.2s;
}

.toggle-track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  background: #94a3b8;
  border-radius: 50%;
  transition:
    transform 0.2s,
    background 0.2s;
}

.toggle-input:checked + .toggle-track {
  background: #3b82f6;
}

.toggle-input:checked + .toggle-track::after {
  transform: translateX(16px);
  background: #fff;
}

.setting-number-input {
  width: 60px;
  padding: 4px 8px;
  border: 1px solid #334155;
  border-radius: 6px;
  background: rgba(2, 6, 23, 0.6);
  color: #e2e8f0;
  font-size: 13px;
  font-family: inherit;
  text-align: center;
  flex-shrink: 0;
  -moz-appearance: textfield;
}

.setting-number-input::-webkit-inner-spin-button,
.setting-number-input::-webkit-outer-spin-button {
  opacity: 1;
}
</style>
