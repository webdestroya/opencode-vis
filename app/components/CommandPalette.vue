<template>
  <dialog
    ref="dialogRef"
    class="palette-backdrop"
    @close="$emit('close')"
    @click.self="dialogRef?.close()"
  >
    <div class="palette">
      <input
        ref="inputRef"
        v-model="query"
        type="text"
        class="palette-search"
        placeholder="Type a command..."
        @keydown="handleKeydown"
      />
      <div v-if="filteredActions.length === 0" class="palette-empty">No matching commands</div>
      <div v-else ref="listRef" class="palette-list">
        <button
          v-for="(action, idx) in filteredActions"
          :key="action.id"
          :ref="(el) => { if (idx === highlightIndex) activeItemEl = el as HTMLElement | null; }"
          type="button"
          class="palette-item"
          :class="{ 'is-active': idx === highlightIndex, 'is-disabled': action.disabled }"
          @click="execute(action)"
          @mouseenter="highlightIndex = idx"
        >
          <Icon :icon="action.icon" :width="16" :height="16" class="palette-icon" />
          <span class="palette-label">{{ action.label }}</span>
          <span v-if="action.shortcut" class="palette-shortcut">
            <template v-for="(part, pidx) in parseShortcut(action.shortcut)" :key="pidx">
              <kbd v-if="part.type === 'key'">{{ part.text }}</kbd>
              <span v-else class="palette-key-sep">{{ part.text }}</span>
            </template>
          </span>
        </button>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { Icon } from '@iconify/vue';

export type PaletteAction = {
  id: string;
  label: string;
  icon: string;
  shortcut?: string;
  disabled?: boolean;
};

const props = defineProps<{
  open: boolean;
  actions: PaletteAction[];
}>();

const emit = defineEmits<{
  (event: 'close'): void;
  (event: 'execute', actionId: string): void;
}>();

const dialogRef = ref<HTMLDialogElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const listRef = ref<HTMLDivElement | null>(null);
const activeItemEl = ref<HTMLElement | null>(null);
const query = ref('');
const highlightIndex = ref(0);

const filteredActions = computed(() => {
  const q = query.value.toLowerCase().trim();
  if (!q) return props.actions;
  return props.actions.filter((a) => a.label.toLowerCase().includes(q));
});

// Reset state when opening
watch(
  () => props.open,
  (open) => {
    const el = dialogRef.value;
    if (!el) return;
    if (open) {
      query.value = '';
      highlightIndex.value = 0;
      if (!el.open) el.showModal();
      nextTick(() => {
        inputRef.value?.focus();
      });
    } else if (el.open) {
      el.close();
    }
  },
);

// Reset highlight when query changes
watch(query, () => {
  // Find first non-disabled item
  const idx = filteredActions.value.findIndex((a) => !a.disabled);
  highlightIndex.value = idx >= 0 ? idx : 0;
});

// Scroll active item into view
watch(highlightIndex, () => {
  nextTick(() => {
    activeItemEl.value?.scrollIntoView({ block: 'nearest' });
  });
});

function findNextEnabled(from: number, direction: 1 | -1): number {
  const list = filteredActions.value;
  if (list.length === 0) return 0;
  let idx = from;
  for (let i = 0; i < list.length; i++) {
    idx = (idx + direction + list.length) % list.length;
    if (!list[idx]!.disabled) return idx;
  }
  return from; // all disabled, stay put
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    highlightIndex.value = findNextEnabled(highlightIndex.value, 1);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    highlightIndex.value = findNextEnabled(highlightIndex.value, -1);
  } else if (event.key === 'Enter') {
    event.preventDefault();
    const action = filteredActions.value[highlightIndex.value];
    if (action && !action.disabled) {
      emit('execute', action.id);
    }
  } else if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
  }
}

function execute(action: PaletteAction) {
  if (action.disabled) return;
  emit('execute', action.id);
}

type ShortcutPart = { type: 'key' | 'sep'; text: string };

function parseShortcut(shortcut: string): ShortcutPart[] {
  const parts: ShortcutPart[] = [];
  // Split on + but keep multi-char keys together, also handle space-separated combos like "Esc Esc"
  const segments = shortcut.split(/(\s+|\+)/);
  for (const seg of segments) {
    const trimmed = seg.trim();
    if (!trimmed) continue;
    if (trimmed === '+') {
      parts.push({ type: 'sep', text: '+' });
    } else if (trimmed === '/') {
      parts.push({ type: 'sep', text: ' / ' });
    } else {
      parts.push({ type: 'key', text: trimmed });
    }
  }
  return parts;
}
</script>

<style scoped>
.palette-backdrop {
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
  align-items: flex-start;
  justify-content: center;
  padding-top: min(20vh, 160px);
}

.palette-backdrop:not([open]) {
  display: none;
}

.palette-backdrop::backdrop {
  background: rgba(2, 6, 23, 0.65);
}

.palette {
  width: min(480px, 95vw);
  max-height: 420px;
  display: flex;
  flex-direction: column;
  background: rgba(15, 23, 42, 0.98);
  border: 1px solid #334155;
  border-radius: 12px;
  box-shadow: 0 16px 48px rgba(2, 6, 23, 0.55);
  color: #e2e8f0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
  overflow: hidden;
}

.palette-search {
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-bottom: 1px solid #334155;
  background: transparent;
  color: #e2e8f0;
  font-size: 14px;
  font-family: inherit;
  outline: none;
  box-sizing: border-box;
}

.palette-search::placeholder {
  color: #475569;
}

.palette-list {
  overflow-y: auto;
  padding: 4px;
  flex: 1;
  min-height: 0;
}

.palette-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 12px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: #e2e8f0;
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  text-align: left;
  transition: background 0.1s;
}

.palette-item.is-active {
  background: rgba(59, 130, 246, 0.15);
  border-color: rgba(59, 130, 246, 0.3);
}

.palette-item.is-disabled {
  opacity: 0.35;
  cursor: default;
}

.palette-item.is-disabled.is-active {
  background: transparent;
  border-color: transparent;
}

.palette-icon {
  flex-shrink: 0;
  color: #94a3b8;
}

.palette-label {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.palette-shortcut {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
  margin-left: auto;
}

.palette-shortcut kbd {
  display: inline-block;
  padding: 1px 5px;
  font-size: 10px;
  font-family: inherit;
  line-height: 1.4;
  color: #94a3b8;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 4px;
  white-space: nowrap;
}

.palette-key-sep {
  font-size: 10px;
  color: #475569;
  margin: 0 1px;
}

.palette-empty {
  padding: 24px 16px;
  text-align: center;
  font-size: 12px;
  color: #64748b;
}
</style>
