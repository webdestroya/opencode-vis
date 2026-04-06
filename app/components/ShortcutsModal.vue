<template>
  <dialog
    ref="dialogRef"
    class="modal-backdrop"
    @close="$emit('close')"
    @click.self="dialogRef?.close()"
  >
    <div class="modal">
      <header class="modal-header">
        <div class="modal-title">Keyboard Shortcuts</div>
        <button type="button" class="modal-close-button" @click="dialogRef?.close()">
          <Icon icon="lucide:x" :width="14" :height="14" />
        </button>
      </header>
      <div class="shortcuts-body">
        <div class="shortcut-group">
          <h3 class="shortcut-group-title">Global</h3>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>{{ modKey }}</kbd><span class="key-sep">+</span><kbd>K</kbd></span>
            <span class="shortcut-desc">Command palette</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>{{ modKey }}</kbd><span class="key-sep">+</span><kbd>;</kbd></span>
            <span class="shortcut-desc">New session</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>{{ modKey }}</kbd><span class="key-sep">+</span><kbd>G</kbd></span>
            <span class="shortcut-desc">Open session dropdown</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>{{ modKey }}</kbd><span class="key-sep">+</span><kbd>G</kbd> <kbd>G</kbd></span>
            <span class="shortcut-desc">Jump to notification</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Alt</kbd><span class="key-sep">+</span><kbd>N</kbd></span>
            <span class="shortcut-desc">New session</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Alt</kbd><span class="key-sep">+</span><kbd>O</kbd></span>
            <span class="shortcut-desc">Open shell</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Alt</kbd><span class="key-sep">+</span><kbd>Left</kbd> / <kbd>Right</kbd></span>
            <span class="shortcut-desc">Switch session <span class="shortcut-note">(enable in Settings)</span></span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Alt</kbd><span class="key-sep">+</span><kbd>Up</kbd> / <kbd>Down</kbd></span>
            <span class="shortcut-desc">Switch project <span class="shortcut-note">(enable in Settings)</span></span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Esc</kbd></span>
            <span class="shortcut-desc">Close modal / picker</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Esc</kbd> <kbd>Esc</kbd></span>
            <span class="shortcut-desc">Abort session</span>
          </div>
        </div>

        <div class="shortcut-group">
          <h3 class="shortcut-group-title">Input</h3>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>{{ modKey }}</kbd><span class="key-sep">+</span><kbd>Enter</kbd></span>
            <span class="shortcut-desc">Send message</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Enter</kbd></span>
            <span class="shortcut-desc">Send message <span class="shortcut-note">(when Enter-to-send is on)</span></span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Tab</kbd> / <kbd>Shift</kbd><span class="key-sep">+</span><kbd>Tab</kbd></span>
            <span class="shortcut-desc">Cycle agent</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>{{ modKey }}</kbd><span class="key-sep">+</span><kbd>.</kbd> / <kbd>{{ modKey }}</kbd><span class="key-sep">+</span><kbd>,</kbd></span>
            <span class="shortcut-desc">Cycle thinking variant</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>{{ modKey }}</kbd><span class="key-sep">+</span><kbd>M</kbd></span>
            <span class="shortcut-desc">Open model picker</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Up</kbd></span>
            <span class="shortcut-desc">Input history (when empty)</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Down</kbd></span>
            <span class="shortcut-desc">Favorites (when empty)</span>
          </div>
        </div>

        <div class="shortcut-group">
          <h3 class="shortcut-group-title">Windows</h3>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>/</kbd> or <kbd>{{ modKey }}</kbd><span class="key-sep">+</span><kbd>F</kbd></span>
            <span class="shortcut-desc">Open search</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Enter</kbd> / <kbd>Shift</kbd><span class="key-sep">+</span><kbd>Enter</kbd></span>
            <span class="shortcut-desc">Next / previous match</span>
          </div>
          <div class="shortcut-row">
            <span class="shortcut-keys"><kbd>Esc</kbd></span>
            <span class="shortcut-desc">Close search or window</span>
          </div>
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { Icon } from '@iconify/vue';

const props = defineProps<{
  open: boolean;
}>();

defineEmits<{
  (event: 'close'): void;
}>();

const dialogRef = ref<HTMLDialogElement | null>(null);
const modKey = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent) ? 'Cmd' : 'Ctrl';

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
  width: min(520px, 95vw);
  max-height: 80vh;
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
  flex-shrink: 0;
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

.shortcuts-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  min-height: 0;
}

.shortcut-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.shortcut-group-title {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #64748b;
  margin: 0;
  padding-bottom: 4px;
  border-bottom: 1px solid rgba(51, 65, 85, 0.5);
}

.shortcut-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 3px 0;
}

.shortcut-keys {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}

.shortcut-desc {
  font-size: 12px;
  color: #94a3b8;
  text-align: right;
  min-width: 0;
}

.shortcut-note {
  font-style: italic;
  color: #64748b;
  font-size: 11px;
}

.key-sep {
  font-size: 10px;
  color: #475569;
  margin: 0 1px;
}

kbd {
  display: inline-block;
  padding: 1px 6px;
  font-size: 11px;
  font-family: inherit;
  line-height: 1.4;
  color: #e2e8f0;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 4px;
  box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.2);
  white-space: nowrap;
}
</style>
