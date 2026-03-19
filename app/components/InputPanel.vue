<template>
  <div class="input-panel">
    <div class="history-dropdown-wrapper">
      <Dropdown
        ref="historyDropdownRef"
        v-model:open="historyOpen"
        auto-close
        popup-class="history-popup"
        @select="handleHistorySelect"
      >
        <template #trigger><span /></template>
        <template #default>
          <div class="dropdown-list">
            <DropdownItem v-for="(entry, i) in userHistory" :key="i" :value="entry">
              <div class="history-item" :style="historyEntryStyle(entry)" :title="entry.text">
                <div class="history-item-text">{{ entry.text }}</div>
                <div v-if="hasHistoryEntryTarget(entry)" class="history-item-target">
                  <span
                    v-if="entry.agent"
                    class="history-target-agent"
                    :style="historyEntryAgentStyle(entry)"
                  >
                    {{ entry.agent }}
                  </span>
                  <span v-if="historyEntryModelDisplayName(entry)" class="history-target-model">
                    {{ historyEntryModelDisplayName(entry) }}
                  </span>
                  <span v-if="historyEntryProviderLabel(entry)" class="history-target-provider">
                    {{ historyEntryProviderLabel(entry) }}
                  </span>
                  <span v-if="entry.variant" class="history-target-separator">&middot;</span>
                  <span v-if="entry.variant" class="history-target-variant">{{
                    entry.variant
                  }}</span>
                </div>
              </div>
              <button
                type="button"
                class="history-action-button"
                :class="{ 'is-favorited': isFavorite(entry) }"
                title="Bookmark"
                @click.stop="addFavorite(entry)"
              >
                <Icon icon="lucide:bookmark" :width="14" :height="14" />
              </button>
            </DropdownItem>
          </div>
        </template>
      </Dropdown>
      <Dropdown
        ref="favoritesDropdownRef"
        v-model:open="favoritesOpen"
        auto-close
        popup-class="history-popup"
        @select="handleFavoriteSelect"
      >
        <template #trigger><span /></template>
        <template #default>
          <div class="dropdown-list">
            <DropdownItem v-for="(entry, i) in favorites" :key="i" :value="entry">
              <div class="history-item" :style="historyEntryStyle(entry)" :title="entry.text">
                <div class="history-item-text">{{ entry.text }}</div>
                <div v-if="hasHistoryEntryTarget(entry)" class="history-item-target">
                  <span
                    v-if="entry.agent"
                    class="history-target-agent"
                    :style="historyEntryAgentStyle(entry)"
                  >
                    {{ entry.agent }}
                  </span>
                  <span v-if="historyEntryModelDisplayName(entry)" class="history-target-model">
                    {{ historyEntryModelDisplayName(entry) }}
                  </span>
                  <span v-if="historyEntryProviderLabel(entry)" class="history-target-provider">
                    {{ historyEntryProviderLabel(entry) }}
                  </span>
                  <span v-if="entry.variant" class="history-target-separator">&middot;</span>
                  <span v-if="entry.variant" class="history-target-variant">{{
                    entry.variant
                  }}</span>
                </div>
              </div>
              <button
                type="button"
                class="history-action-button remove"
                title="Remove from favorites"
                @click.stop="confirmRemoveFavorite(i)"
              >
                <Icon icon="lucide:trash-2" :width="14" :height="14" />
              </button>
            </DropdownItem>
          </div>
        </template>
      </Dropdown>
    </div>
    <div class="input-message" :style="inputMessageStyle">
      <textarea
        ref="textareaRef"
        v-model="messageValue"
        class="input-textarea"
        :disabled="false"
        placeholder="Send a message..."
        @keydown="handleKeydown"
        @keyup="updateCursorPosition"
        @click="updateCursorPosition"
        @input="updateCursorPosition"
        @paste="handlePaste"
        @drop="handleDrop"
        @dragover.prevent
        @dragenter.prevent
      ></textarea>
      <input
        ref="fileInputRef"
        class="file-input"
        type="file"
        :accept="acceptMime"
        multiple
        @change="handleFileChange"
      />
      <div v-if="attachments.length > 0" class="attachment-list">
        <div v-for="item in attachments" :key="item.id" class="attachment-item">
          <img
            v-if="item.mime.startsWith('image/')"
            class="attachment-thumb clickable"
            :src="item.dataUrl"
            :alt="item.filename"
            @click="$emit('open-image', { url: item.dataUrl, filename: item.filename })"
          />
          <div class="attachment-meta">
            <div class="attachment-name">{{ item.filename }}</div>
            <div class="attachment-type">{{ item.mime }}</div>
          </div>
          <button
            type="button"
            class="attachment-remove"
            @click="$emit('remove-attachment', item.id)"
          >
            <Icon icon="lucide:x" :width="12" :height="12" />
          </button>
        </div>
      </div>
      <div class="command-dropdown-wrapper">
        <Dropdown
          ref="commandDropdownRef"
          :open="commandPopupOpen"
          :auto-close="false"
          :auto-focus="false"
          :auto-highlight="true"
          popup-class="input-dropdown-popup command-popup"
          @select="handleCommandSelect"
        >
          <template #trigger><span /></template>
          <template #default>
            <div class="dropdown-list">
              <DropdownItem
                v-for="command in commandMatches"
                :key="command.name"
                :value="command.name"
              >
                <div class="command-dropdown-item">
                  <div class="command-name">/{{ command.name }}</div>
                  <div v-if="command.description" class="command-desc">
                    {{ command.description }}
                  </div>
                </div>
              </DropdownItem>
            </div>
          </template>
        </Dropdown>
      </div>
      <div class="at-dropdown-wrapper">
        <Dropdown
          ref="atDropdownRef"
          :open="atPopupOpen"
          :auto-close="false"
          :auto-focus="false"
          :auto-highlight="true"
          popup-class="input-dropdown-popup at-popup"
          @select="handleAtSelect"
        >
          <template #trigger><span /></template>
          <template #default>
            <div class="dropdown-list">
              <DropdownItem
                v-for="item in atMatches"
                :key="item.kind === 'agent' ? `agent:${item.id}` : `file:${item.path}`"
                :value="item"
              >
                <div v-if="item.kind === 'agent'" class="at-dropdown-item at-agent-item">
                  <span class="at-agent-name" :style="item.color ? { color: item.color } : undefined">@{{ item.label }}</span>
                  <span v-if="item.description" class="at-agent-description">{{ item.description }}</span>
                </div>
                <div v-else class="file-dropdown-item" :class="{ 'is-directory': isDirectoryEntry(item.path) }">
                  <span class="file-basename">{{ fileBasename(item.path) }}</span>
                  <span v-if="fileDirectory(item.path)" class="file-directory">{{
                    fileDirectory(item.path)
                  }}</span>
                </div>
              </DropdownItem>
            </div>
          </template>
        </Dropdown>
      </div>
      <div class="input-toolbar">
        <div class="input-selects">
          <div class="input-field compact">
            <Dropdown
              v-model="modeValue"
              :placeholder="hasAgentOptions ? 'Select agent' : 'Loading agents...'"
              :disabled="props.disabled || !hasAgentOptions"
              button-class="input-control input-dropdown-button"
              popup-class="input-dropdown-popup"
              auto-close
              title="Agent (Tab)"
              @update:open="handleModelDropdownOpenChange"
            >
              <template #value="{ value: id }">
                <span :style="agentValueStyle(id)">{{ findAgent(id)?.label }}</span>
              </template>
              <template #default>
                <div class="dropdown-list">
                  <div v-if="!hasAgentOptions" class="dropdown-empty">Loading agents...</div>
                  <DropdownItem v-for="agent in agentOptions" :key="agent.id" :value="agent.id">
                    <div class="agent-dropdown-item">
                      <span class="agent-dropdown-name" :style="agentOptionNameStyle(agent)">
                        {{ agent.label }}
                      </span>
                      <span
                        v-if="agent.description"
                        class="agent-dropdown-description"
                        :title="agent.description"
                      >
                        {{ agent.description }}
                      </span>
                    </div>
                  </DropdownItem>
                </div>
              </template>
            </Dropdown>
          </div>
        </div>
        <div class="input-field compact">
          <div ref="modelDropdownRef" class="input-dropdown-root">
            <Dropdown
              v-model="modelValue"
              :placeholder="hasModelOptions ? 'Select model' : 'Loading models...'"
              :disabled="props.disabled || !hasModelOptions"
              button-class="input-control input-dropdown-button"
              popup-class="input-dropdown-popup"
              auto-close
              title="Model (Ctrl-M)"
              @update:open="handleModelDropdownOpenChange"
            >
              <template #value="{ value: id }">
                <div class="model-button-label">
                  <span
                    v-if="findModelOption(id)?.providerLabel ?? findModelOption(id)?.providerID"
                    class="model-button-provider"
                    >{{
                      findModelOption(id)?.providerLabel ?? findModelOption(id)?.providerID
                    }}</span
                  >
                  <span class="model-button-name">{{ findModelOption(id)?.displayName }}</span>
                </div>
              </template>
              <template #default>
                <div class="model-picker">
                  <DropdownSearch
                    v-model="modelSearchQuery"
                    placeholder="Search..."
                    class="model-search"
                  />
                  <div class="model-picker-list">
                    <div class="dropdown-list">
                      <div v-if="!hasModelOptions" class="dropdown-empty">Loading models...</div>
                      <div
                        v-else-if="filteredGroupedModelOptions.length === 0"
                        class="dropdown-empty"
                      >
                        No matching models
                      </div>
                      <template
                        v-for="group in filteredGroupedModelOptions"
                        :key="group.providerID"
                      >
                        <DropdownLabel>{{ group.label }}</DropdownLabel>
                        <DropdownItem
                          v-for="model in group.models"
                          :key="model.id"
                          :value="model.id"
                        >
                          <div class="model-dropdown-item">
                            <span class="model-dropdown-name">{{ model.displayName }}</span>
                            <span class="model-dropdown-path"
                              >{{ model.providerID }}/{{ model.modelID }}</span
                            >
                          </div>
                        </DropdownItem>
                      </template>
                    </div>
                  </div>
                </div>
              </template>
            </Dropdown>
          </div>
        </div>
        <div class="input-field compact">
          <Dropdown
            v-model="thinkingKeyValue"
            :placeholder="hasThinkingOptions ? 'Select variant' : 'Loading...'"
            :disabled="props.disabled || !hasThinkingOptions"
            button-class="input-control input-dropdown-button"
            popup-class="input-dropdown-popup"
            auto-close
            title="Variant (Ctrl-, / Ctrl-.)"
            @update:open="handleModelDropdownOpenChange"
          >
            <template #value="{ value: key }">
              <span :style="thinkingValueStyle(key)">{{ findThinkingChoice(key)?.label }}</span>
            </template>
            <template #default>
              <div class="dropdown-list">
                <div v-if="!hasThinkingOptions" class="dropdown-empty">Loading...</div>
                <DropdownItem
                  v-for="option in thinkingChoices"
                  :key="option.key"
                  :value="option.key"
                >
                  <span class="dropdown-item-label">{{ option.label }}</span>
                </DropdownItem>
              </div>
            </template>
          </Dropdown>
        </div>
        <div class="input-actions">
          <button
            type="button"
            class="input-button suppress-button"
            :class="{ active: suppressAutoWindows }"
            :title="suppressAutoWindows ? 'Auto windows suppressed' : 'Suppress auto windows'"
            @click="suppressAutoWindows = !suppressAutoWindows"
          >
            <Icon
              :icon="suppressAutoWindows ? 'lucide:eye-off' : 'lucide:eye'"
              :width="16"
              :height="16"
            />
          </button>
          <button
            type="button"
            class="input-button bookmark-button"
            :title="messageValue.trim() ? 'Bookmark current input' : 'Open bookmarks (\u2193)'"
            @click="messageValue.trim() ? bookmarkCurrentInput() : (favoritesOpen = true)"
          >
            <Icon
              :icon="messageValue.trim() ? 'lucide:bookmark-plus' : 'lucide:bookmark'"
              :width="16"
              :height="16"
            />
            <Transition name="bookmark-toast">
              <span v-if="bookmarkToastVisible" class="bookmark-toast">Bookmarked!</span>
            </Transition>
          </button>
          <button
            type="button"
            class="input-button attach-button"
            :disabled="props.disabled || props.canAttach === false"
            title="Attach"
            @click="triggerFileInput"
          >
            <Icon icon="lucide:paperclip" :width="16" :height="16" />
          </button>
          <button
            v-if="isThinking"
            type="button"
            class="input-button stop send-button"
            :disabled="props.disabled || !canAbort"
            title="Stop (ESC x2)"
            @click="$emit('abort')"
          >
            <Icon icon="ph:stop-fill" :width="16" :height="16" />
          </button>
          <button
            v-else
            type="button"
            class="input-button primary send-button"
            :disabled="props.disabled || !canSend"
            :title="sendTooltip"
            @click="$emit('send')"
          >
            <Icon icon="lucide:send" :width="16" :height="16" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { Icon } from '@iconify/vue';
import Dropdown from './Dropdown.vue';
import DropdownItem from './Dropdown/Item.vue';
import DropdownLabel from './Dropdown/Label.vue';
import DropdownSearch from './Dropdown/Search.vue';
import { useMessages } from '../composables/useMessages';
import { useFavoriteMessages } from '../composables/useFavoriteMessages';
import { useSettings } from '../composables/useSettings';
import { useFileTree } from '../composables/useFileTree';
type ModelOption = {
  id: string;
  modelID: string;
  label: string;
  displayName: string;
  providerID?: string;
  providerLabel?: string;
};
type CommandOption = { name: string; description?: string; hints?: string[] };
type AgentOption = { id: string; label: string; description?: string; color?: string };
type ThinkingChoice = { key: string; value: string | undefined; label: string };

type AtMatchItem =
  | { kind: 'agent'; id: string; name: string; label: string; description?: string; color?: string }
  | { kind: 'file'; path: string };

type TrackedFilePart = {
  type: 'file';
  mime: string;
  filename: string;
  url: string;
  source: { type: 'file'; text: { start: number; end: number; value: string }; path: string };
};

type TrackedAgentPart = {
  type: 'agent';
  name: string;
  source: { start: number; end: number; value: string };
};

type TrackedPart = TrackedFilePart | TrackedAgentPart;

const props = defineProps<{
  messageInput: string;
  canSend: boolean;
  selectedMode: string;
  agentOptions: AgentOption[];
  hasAgentOptions: boolean;
  selectedModel: string;
  selectedThinking: string | undefined;
  modelOptions: ModelOption[];
  thinkingOptions: Array<string | undefined>;
  hasModelOptions: boolean;
  hasThinkingOptions: boolean;
  canAttach?: boolean;
  isThinking: boolean;
  canAbort: boolean;
  commands: CommandOption[];
  attachments: Array<{ id: string; filename: string; mime: string; dataUrl: string }>;
  agentColor?: string;
  resolveAgentColor?: (agent?: string) => string;
  mentionableAgents: AgentOption[];
  directory: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  (event: 'update:message-input', value: string): void;
  (event: 'update:selected-mode', value: string): void;
  (event: 'update:selected-model', value: string): void;
  (event: 'update:selected-thinking', value: string | undefined): void;
  (
    event: 'apply-history-entry',
    payload: {
      text: string;
      agent?: string;
      model?: string;
      variant?: string;
    },
  ): void;
  (event: 'send'): void;
  (event: 'abort'): void;
  (event: 'add-attachments', files: File[]): void;
  (event: 'remove-attachment', id: string): void;
  (event: 'open-image', payload: { url: string; filename: string }): void;
  (event: 'instant-command', name: string): void;
}>();

const messageValue = computed({
  get: () => props.messageInput,
  set: (value) => emit('update:message-input', value),
});

const textareaRef = ref<HTMLTextAreaElement | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);
const modelDropdownRef = ref<HTMLElement | null>(null);
const modelSearchQuery = ref('');
const acceptMime = 'image/png,image/jpeg,image/gif,image/webp';

const { enterToSend, suppressAutoWindows, showDirectoriesInMention } = useSettings();

// --- Input history navigation ---
const { roots: messageRoots, getTextContent } = useMessages();
const historyOpen = ref(false);
const favoritesOpen = ref(false);

type DropdownRef = {
  moveHighlight: (direction: 'up' | 'down') => void;
  selectHighlighted: () => boolean;
  clearHighlight: () => void;
};

const historyDropdownRef = ref<DropdownRef | null>(null);
const favoritesDropdownRef = ref<DropdownRef | null>(null);
const commandDropdownRef = ref<DropdownRef | null>(null);
const atDropdownRef = ref<DropdownRef | null>(null);

type HistoryEntry = {
  text: string;
  agent?: string;
  agentColor?: string;
  model?: string;
  variant?: string;
};

function findAgentOption(id: string | undefined) {
  if (!id) return undefined;
  return props.agentOptions.find((option) => option.id === id);
}

function historyEntryColor(entry: HistoryEntry) {
  return (
    entry.agentColor ||
    props.resolveAgentColor?.(entry.agent) ||
    findAgentOption(entry.agent)?.color
  );
}

function historyEntryStyle(entry: HistoryEntry) {
  const color = historyEntryColor(entry);
  return { borderLeftColor: color ? `${color}99` : '#334155' };
}

function historyEntryAgentStyle(entry: HistoryEntry) {
  const color = historyEntryColor(entry);
  return color ? { color } : undefined;
}

function historyEntryModelDisplayName(entry: HistoryEntry) {
  if (!entry.model) return undefined;
  return findModelOption(entry.model)?.displayName;
}

function historyEntryProviderLabel(entry: HistoryEntry) {
  if (!entry.model) return undefined;
  return findModelOption(entry.model)?.providerLabel;
}

function hasHistoryEntryTarget(entry: HistoryEntry) {
  return Boolean(
    entry.agent ||
    historyEntryModelDisplayName(entry) ||
    historyEntryProviderLabel(entry) ||
    entry.variant,
  );
}

const { favorites, addFavorite, removeFavorite, isFavorite } = useFavoriteMessages();

const userHistory = computed(() => {
  const result: HistoryEntry[] = [];
  for (const msg of messageRoots.value) {
    if (msg.role !== 'user') continue;
    const text = getTextContent(msg.id);
    if (!text) continue;
    const agent = 'agent' in msg ? (msg.agent as string | undefined) : undefined;
    const agentOption = agent ? props.agentOptions.find((a) => a.id === agent) : undefined;
    const resolvedAgentColor = props.resolveAgentColor?.(agent);
    const model = msg.model ? `${msg.model.providerID}/${msg.model.modelID}` : undefined;
    const variant = msg.variant;
    result.push({
      text,
      agent,
      agentColor: agentOption?.color || resolvedAgentColor,
      model,
      variant,
    });
  }
  return result;
});

function applyHistoryEntry(entry: HistoryEntry) {
  emit('apply-history-entry', {
    text: entry.text,
    agent: entry.agent,
    model: entry.model,
    variant: entry.variant,
  });
  nextTick(() => textareaRef.value?.focus());
}

const bookmarkToastVisible = ref(false);
let bookmarkToastTimer: ReturnType<typeof setTimeout> | null = null;

function bookmarkCurrentInput() {
  const text = messageValue.value.trim();
  if (!text) return;
  const agent = props.selectedMode || undefined;
  const agentOption = agent ? props.agentOptions.find((a) => a.id === agent) : undefined;
  const resolvedAgentColor = props.resolveAgentColor?.(agent);
  addFavorite({
    text,
    agent,
    agentColor: agentOption?.color || resolvedAgentColor,
    model: props.selectedModel || undefined,
    variant: props.selectedThinking,
  });
  messageValue.value = '';
  // Show toast
  if (bookmarkToastTimer) clearTimeout(bookmarkToastTimer);
  bookmarkToastVisible.value = true;
  bookmarkToastTimer = setTimeout(() => {
    bookmarkToastVisible.value = false;
  }, 1500);
  nextTick(() => textareaRef.value?.focus());
}

function toHistoryEntry(value: unknown): HistoryEntry | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.text !== 'string') return null;
  const entry: HistoryEntry = { text: candidate.text };
  if (typeof candidate.agent === 'string') entry.agent = candidate.agent;
  if (typeof candidate.agentColor === 'string') entry.agentColor = candidate.agentColor;
  if (typeof candidate.model === 'string') entry.model = candidate.model;
  if (typeof candidate.variant === 'string') entry.variant = candidate.variant;
  return entry;
}

function handleHistorySelect(entry: unknown) {
  const value = toHistoryEntry(entry);
  if (!value) return;
  applyHistoryEntry(value);
}

function handleFavoriteSelect(entry: unknown) {
  const value = toHistoryEntry(entry);
  if (!value) return;
  applyHistoryEntry(value);
}

function confirmRemoveFavorite(index: number) {
  if (!window.confirm('Remove this message from favorites?')) return;
  removeFavorite(index);
}

watch(historyOpen, (open) => {
  if (open) {
    favoritesOpen.value = false;
    // Highlight the last (most recent) item and scroll to it
    nextTick(() => historyDropdownRef.value?.moveHighlight('up'));
  } else {
    nextTick(() => textareaRef.value?.focus());
  }
});

watch(favoritesOpen, (open) => {
  if (open) {
    historyOpen.value = false;
    nextTick(() => favoritesDropdownRef.value?.moveHighlight('down'));
  } else {
    nextTick(() => textareaRef.value?.focus());
  }
});

const sendTooltip = computed(() =>
  enterToSend.value ? 'Ctrl-Enter / Enter to send' : 'Ctrl-Enter to send',
);

const slashQuery = computed(() => {
  const value = messageValue.value;
  if (!value.startsWith('/')) return '';
  const trimmed = value.slice(1);
  const match = trimmed.match(/^(\S*)/);
  return match?.[1] ?? '';
});

const commandMatches = computed(() => {
  if (!messageValue.value.startsWith('/')) return [];
  if (/\s/.test(messageValue.value.slice(1))) return [];
  const query = slashQuery.value.trim().toLowerCase();
  const list = props.commands ?? [];
  const matches = list.filter((command) => command.name.toLowerCase().startsWith(query));
  const limit = 8;
  return matches.slice(0, limit);
});

const commandPopupDismissed = ref(false);

const commandPopupOpen = computed(
  () => !commandPopupDismissed.value && commandMatches.value.length > 0,
);
watch(
  () => messageValue.value,
  () => {
    commandPopupDismissed.value = false;
  },
);

function handleCommandSelect(name: unknown) {
  if (typeof name !== 'string') return;
  if (name === 'mcp') {
    messageValue.value = '';
    emit('instant-command', name);
    return;
  }
  applyCommandSelection(name);
}

function applyCommandSelection(name: string) {
  messageValue.value = `/${name} `;
  nextTick(() => textareaRef.value?.focus());
}

function extractSlashCommand(value: string) {
  if (!value.startsWith('/')) return '';
  const trimmed = value.slice(1);
  const match = trimmed.match(/^(\S+)/);
  return match?.[1] ?? '';
}

function hasMatchingCommand(name: string) {
  if (!name) return false;
  return (props.commands ?? []).some(
    (command) => command.name.toLowerCase() === name.toLowerCase(),
  );
}

// --- @ autocomplete (files + agents) ---
const { files: projectFiles } = useFileTree();

// Track cursor position reactively via input/keyup/click events on the textarea.
// We use a ref that is updated on every relevant event rather than reading
// selectionStart inside a computed, because computed cannot observe DOM state.
const cursorPosition = ref(0);

function updateCursorPosition() {
  cursorPosition.value = textareaRef.value?.selectionStart ?? 0;
}

// Track which `@` positions have already been used to select a completion.
// This prevents the popup from re-triggering when the cursor lands inside
// or near a completed `@path/to/file.ts` or `@agentname` reference.
const completedAtPositions = ref(new Set<number>());

// Tracked @-completion parts. Each entry stores the structured part data
// with source position info, so we can include it in the message on send.
const trackedParts = ref<TrackedPart[]>([]);

/**
 * Find the `@` trigger index at the current cursor position, or -1 if none.
 * The `@` must be at a word boundary (start of string, or preceded by whitespace).
 */
function findAtTriggerIndex(value: string, cursor: number): number {
  if (cursor === 0) return -1;
  for (let i = cursor - 1; i >= 0; i--) {
    const ch = value[i];
    if (ch === ' ' || ch === '\n' || ch === '\r' || ch === '\t') return -1;
    if (ch === '@') {
      if (i === 0 || /\s/.test(value[i - 1]!)) return i;
      return -1;
    }
  }
  return -1;
}

/**
 * Extract the @-query at the current cursor position.
 * Returns `null` when there is no active trigger (no `@` near cursor, or the
 * `@` was already used to complete a selection). Returns `''` when the cursor is
 * right after a bare `@`. Returns the partial query otherwise.
 */
const atQuery = computed<string | null>(() => {
  const value = messageValue.value;
  const cursor = cursorPosition.value;
  const atIndex = findAtTriggerIndex(value, cursor);
  if (atIndex < 0) return null;
  if (completedAtPositions.value.has(atIndex)) return null;
  return value.slice(atIndex + 1, cursor);
});

const atMatches = computed<AtMatchItem[]>(() => {
  const query = atQuery.value;
  if (query === null) return [];
  const queryLower = query.toLowerCase();

  // 1. Agent matches (non-primary, non-hidden agents)
  const agentResults: { item: AtMatchItem & { kind: 'agent' }; score: number }[] = [];
  for (const agent of props.mentionableAgents) {
    const nameLower = agent.id.toLowerCase();
    const labelLower = agent.label.toLowerCase();
    const descLower = (agent.description ?? '').toLowerCase();

    let score = 0;
    if (!queryLower) {
      score = 1; // show all agents when query is empty
    } else if (nameLower === queryLower || labelLower === queryLower) {
      score = 3;
    } else if (nameLower.startsWith(queryLower) || labelLower.startsWith(queryLower)) {
      score = 2;
    } else if (nameLower.includes(queryLower) || labelLower.includes(queryLower) || descLower.includes(queryLower)) {
      score = 1;
    }
    if (score > 0) {
      agentResults.push({
        item: {
          kind: 'agent',
          id: agent.id,
          name: agent.id,
          label: agent.label,
          description: agent.description,
          color: agent.color,
        },
        score,
      });
    }
  }
  agentResults.sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label));

  // 2. File matches
  const allFiles = projectFiles.value;

  // Build the searchable list: files, plus optionally directories
  let candidates: string[];
  if (allFiles.length > 0 && showDirectoriesInMention.value) {
    const dirSet = new Set<string>();
    for (const filePath of allFiles) {
      let slash = filePath.indexOf('/');
      while (slash !== -1) {
        dirSet.add(filePath.slice(0, slash) + '/');
        slash = filePath.indexOf('/', slash + 1);
      }
    }
    candidates = [...allFiles, ...Array.from(dirSet).sort()];
  } else {
    candidates = allFiles;
  }

  let fileResults: AtMatchItem[];
  if (!queryLower) {
    // When query is empty (just typed `@`), show first 10 file candidates
    fileResults = candidates.slice(0, 10).map((p) => ({ kind: 'file' as const, path: p }));
  } else {
    // Score and filter by substring match
    type ScoredEntry = { path: string; score: number };
    const scored: ScoredEntry[] = [];

    for (const entry of candidates) {
      const entryLower = entry.toLowerCase();
      const isDir = entry.endsWith('/');
      const trimmed = isDir ? entry.slice(0, -1) : entry;
      const basename = trimmed.slice(trimmed.lastIndexOf('/') + 1).toLowerCase();

      if (basename === queryLower) {
        scored.push({ path: entry, score: 3 });
      } else if (basename.startsWith(queryLower)) {
        scored.push({ path: entry, score: 2 });
      } else if (entryLower.includes(queryLower)) {
        scored.push({ path: entry, score: 1 });
      }
    }

    scored.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));
    fileResults = scored.slice(0, 10).map((r) => ({ kind: 'file' as const, path: r.path }));
  }

  // 3. Combine: agents first, then files
  return [
    ...agentResults.slice(0, 5).map((r) => r.item),
    ...fileResults,
  ];
});

const atPopupDismissed = ref(false);

const atPopupOpen = computed(
  () => !atPopupDismissed.value && atMatches.value.length > 0,
);

// Reset dismissed state only when a genuinely new `@` trigger appears
// (i.e., atQuery transitions from null to non-null).
watch(atQuery, (newVal, oldVal) => {
  if (oldVal === null && newVal !== null) {
    atPopupDismissed.value = false;
  }
});

// Maintain completedAtPositions and trackedParts when the text changes.
// Shift positions when text is inserted/deleted before a tracked token.
watch(
  () => messageValue.value,
  (newValue, oldValue) => {
    if (oldValue === undefined) return;
    const positions = completedAtPositions.value;

    // If nothing to maintain, just do a quick validity check
    if (positions.size === 0 && trackedParts.value.length === 0) return;

    const delta = newValue.length - oldValue.length;

    // Find the edit point: the first character that differs
    const minLen = Math.min(oldValue.length, newValue.length);
    let editStart = 0;
    while (editStart < minLen && oldValue[editStart] === newValue[editStart]) {
      editStart++;
    }

    if (delta === 0 && editStart === minLen) return; // no actual change

    // Shift completedAtPositions
    const newPositions = new Set<number>();
    for (const pos of positions) {
      if (editStart > pos) {
        // Edit is after this position -- keep as-is
        if (pos < newValue.length && newValue[pos] === '@') {
          newPositions.add(pos);
        }
      } else {
        // Edit is at or before this position -- shift by delta
        const shifted = pos + delta;
        if (shifted >= 0 && shifted < newValue.length && newValue[shifted] === '@') {
          newPositions.add(shifted);
        }
      }
    }
    completedAtPositions.value = newPositions;

    // Shift tracked parts
    const surviving: TrackedPart[] = [];
    for (const tp of trackedParts.value) {
      const start = tp.type === 'file' ? tp.source.text.start : tp.source.start;
      const end = tp.type === 'file' ? tp.source.text.end : tp.source.end;
      const value = tp.type === 'file' ? tp.source.text.value : tp.source.value;

      if (editStart >= end) {
        // Edit is entirely after this part -- no shift needed
        surviving.push(tp);
      } else if (editStart <= start) {
        // Edit is entirely before this part -- shift by delta
        const newStart = start + delta;
        const newEnd = end + delta;
        // Validate the shifted token still matches
        if (newStart >= 0 && newEnd <= newValue.length && newValue.slice(newStart, newEnd) === value) {
          if (tp.type === 'file') {
            tp.source.text.start = newStart;
            tp.source.text.end = newEnd;
          } else {
            tp.source.start = newStart;
            tp.source.end = newEnd;
          }
          surviving.push(tp);
        }
        // else: token was corrupted by the edit, drop it
      }
      // else: edit is inside the token range -- the token was edited, drop it
    }
    trackedParts.value = surviving;
  },
);

function handleAtSelect(item: unknown) {
  if (!item || typeof item !== 'object') return;
  const match = item as AtMatchItem;
  if (match.kind === 'agent') {
    applyAgentSelection(match);
  } else {
    applyFileSelection(match.path);
  }
}

function applyFileSelection(selectedPath: string) {
  const value = messageValue.value;
  const cursor = cursorPosition.value;
  const atIndex = findAtTriggerIndex(value, cursor);
  if (atIndex < 0) return;

  // Replace @query with @path + trailing space
  const before = value.slice(0, atIndex);
  const after = value.slice(cursor);
  const insertion = `@${selectedPath} `;
  messageValue.value = before + insertion + after;

  // Record this `@` position as completed so the popup won't re-trigger
  const completedPos = before.length;
  completedAtPositions.value.add(completedPos);

  // Track the file part
  const virtualText = `@${selectedPath}`;
  const baseDir = props.directory.replace(/\/+$/, '');
  const url = `file://${baseDir}/${selectedPath}`;

  trackedParts.value.push({
    type: 'file',
    mime: 'text/plain',
    filename: selectedPath,
    url,
    source: {
      type: 'file',
      text: {
        start: completedPos,
        end: completedPos + virtualText.length,
        value: virtualText,
      },
      path: selectedPath,
    },
  });

  // Immediately dismiss the popup
  atPopupDismissed.value = true;

  // Move cursor to just after the inserted text
  const newCursor = before.length + insertion.length;
  nextTick(() => {
    const ta = textareaRef.value;
    if (ta) {
      ta.focus();
      ta.selectionStart = newCursor;
      ta.selectionEnd = newCursor;
      cursorPosition.value = newCursor;
    }
  });
}

function applyAgentSelection(agent: AtMatchItem & { kind: 'agent' }) {
  const value = messageValue.value;
  const cursor = cursorPosition.value;
  const atIndex = findAtTriggerIndex(value, cursor);
  if (atIndex < 0) return;

  const before = value.slice(0, atIndex);
  const after = value.slice(cursor);
  const insertion = `@${agent.name} `;
  messageValue.value = before + insertion + after;

  const completedPos = before.length;
  completedAtPositions.value.add(completedPos);

  const virtualText = `@${agent.name}`;
  trackedParts.value.push({
    type: 'agent',
    name: agent.name,
    source: {
      start: completedPos,
      end: completedPos + virtualText.length,
      value: virtualText,
    },
  });

  atPopupDismissed.value = true;

  const newCursor = before.length + insertion.length;
  nextTick(() => {
    const ta = textareaRef.value;
    if (ta) {
      ta.focus();
      ta.selectionStart = newCursor;
      ta.selectionEnd = newCursor;
      cursorPosition.value = newCursor;
    }
  });
}

function clearTrackedParts() {
  trackedParts.value = [];
  completedAtPositions.value.clear();
}

function isDirectoryEntry(entry: string) {
  return entry.endsWith('/');
}

function fileBasename(filePath: string) {
  const isDir = filePath.endsWith('/');
  const trimmed = isDir ? filePath.slice(0, -1) : filePath;
  const lastSlash = trimmed.lastIndexOf('/');
  const name = lastSlash < 0 ? trimmed : trimmed.slice(lastSlash + 1);
  return isDir ? name + '/' : name;
}

function fileDirectory(filePath: string) {
  const isDir = filePath.endsWith('/');
  const trimmed = isDir ? filePath.slice(0, -1) : filePath;
  const lastSlash = trimmed.lastIndexOf('/');
  return lastSlash < 0 ? '' : trimmed.slice(0, lastSlash);
}

function nextCyclicIndex(current: string | undefined, options: Array<string | undefined>) {
  if (options.length === 0) return -1;
  const index = options.indexOf(current);
  if (index < 0) return 0;
  return (index + 1) % options.length;
}

function prevCyclicIndex(current: string | undefined, options: Array<string | undefined>) {
  if (options.length === 0) return -1;
  const index = options.indexOf(current);
  if (index < 0) return options.length - 1;
  return (index - 1 + options.length) % options.length;
}

function cycleAgent(direction: 'next' | 'prev') {
  if (!props.hasAgentOptions) return false;
  const options = (props.agentOptions ?? []).map((option) => option.id);
  const nextIndex =
    direction === 'next'
      ? nextCyclicIndex(props.selectedMode, options)
      : prevCyclicIndex(props.selectedMode, options);
  if (nextIndex < 0) return false;
  emit('update:selected-mode', options[nextIndex]!);
  return true;
}

function cycleVariant(direction: 'next' | 'prev') {
  if (!props.hasThinkingOptions) return false;
  const options = props.thinkingOptions ?? [];
  const nextIndex =
    direction === 'next'
      ? nextCyclicIndex(props.selectedThinking, options)
      : prevCyclicIndex(props.selectedThinking, options);
  if (nextIndex < 0) return false;
  emit('update:selected-thinking', options[nextIndex]!);
  return true;
}

function openModelPicker() {
  if (!props.hasModelOptions) return false;
  const root = modelDropdownRef.value;
  if (!root) return false;
  const button = root.querySelector('button');
  if (!(button instanceof HTMLButtonElement)) return false;
  button.focus();
  button.click();
  return true;
}

function handleModelDropdownOpenChange(open: boolean) {
  if (open) {
    modelSearchQuery.value = '';
  } else {
    nextTick(() => {
      textareaRef.value?.focus();
    });
  }
}

function handleKeydown(event: KeyboardEvent) {
  // Update cursor position for @-mention tracking
  nextTick(updateCursorPosition);

  // --- @ autocomplete keyboard handling ---
  if (atPopupOpen.value) {
    if (event.key === 'Escape') {
      event.preventDefault();
      atPopupDismissed.value = true;
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      atDropdownRef.value?.moveHighlight('down');
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      atDropdownRef.value?.moveHighlight('up');
      return;
    }
    if (
      event.key === 'Tab' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      atDropdownRef.value?.selectHighlighted();
      return;
    }
    if (
      event.key === 'Enter' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      atDropdownRef.value?.selectHighlighted();
      return;
    }
  }

  if (commandPopupOpen.value) {
    if (event.key === 'Escape') {
      event.preventDefault();
      commandPopupDismissed.value = true;
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      commandDropdownRef.value?.moveHighlight('down');
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      commandDropdownRef.value?.moveHighlight('up');
      return;
    }
    if (
      event.key === 'Tab' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      commandDropdownRef.value?.selectHighlighted();
      return;
    }
    if (
      event.key === 'Enter' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      commandDropdownRef.value?.selectHighlighted();
    }
    return;
  }
  // --- Input history: open dropdown when ArrowUp on empty input ---
  if (
    event.key === 'ArrowUp' &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !event.shiftKey &&
    messageValue.value === '' &&
    userHistory.value.length > 0
  ) {
    event.preventDefault();
    historyOpen.value = true;
    return;
  }
  if (
    event.key === 'ArrowDown' &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !event.shiftKey &&
    messageValue.value === '' &&
    favorites.value.length > 0
  ) {
    event.preventDefault();
    favoritesOpen.value = true;
    return;
  }
  if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const direction: 'next' | 'prev' = event.shiftKey ? 'prev' : 'next';
    if (!cycleAgent(direction)) return;
    event.preventDefault();
    return;
  }
  if (event.ctrlKey && !event.metaKey && !event.altKey && event.key === '.') {
    if (!cycleVariant('next')) return;
    event.preventDefault();
    return;
  }
  if (event.ctrlKey && !event.metaKey && !event.altKey && event.key === ',') {
    if (!cycleVariant('prev')) return;
    event.preventDefault();
    return;
  }
  if (event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'm') {
    if (!openModelPicker()) return;
    event.preventDefault();
    return;
  }
  // Ctrl+Enter: always send
  if (event.key === 'Enter' && event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    emit('send');
    return;
  }
  // Enter (no modifiers): send or newline depending on setting
  if (
    event.key === 'Enter' &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !event.altKey
  ) {
    if (enterToSend.value) {
      event.preventDefault();
      emit('send');
      return;
    }
    // Default: send only for recognized slash commands
    if (messageValue.value.startsWith('/')) {
      const commandName = extractSlashCommand(messageValue.value);
      if (hasMatchingCommand(commandName)) {
        event.preventDefault();
        emit('send');
      }
    }
  }
}

function triggerFileInput() {
  fileInputRef.value?.click();
}

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement | null;
  const files = input?.files ? Array.from(input.files) : [];
  if (files.length > 0) emit('add-attachments', files);
  if (input) input.value = '';
  nextTick(() => {
    textareaRef.value?.focus();
  });
}

function handlePaste(event: ClipboardEvent) {
  const items = event.clipboardData?.items ? Array.from(event.clipboardData.items) : [];
  if (items.length === 0) return;
  const files = items
    .filter((item) => item.kind === 'file')
    .map((item) => item.getAsFile())
    .filter((file): file is File => Boolean(file));
  if (files.length === 0) return;
  event.preventDefault();
  emit('add-attachments', files);
}

function handleDrop(event: DragEvent) {
  const files = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : [];
  if (files.length === 0) return;
  event.preventDefault();
  emit('add-attachments', files);
}

const modeValue = computed({
  get: () => props.selectedMode,
  set: (value) => emit('update:selected-mode', value),
});

const modelValue = computed({
  get: () => props.selectedModel,
  set: (value) => emit('update:selected-model', value),
});

function findAgent(id: unknown): AgentOption | undefined {
  if (id == null) return undefined;
  return (props.agentOptions ?? []).find((a) => a.id === id);
}

function resolveAgentStyle(name?: string, explicitColor?: string) {
  const color = explicitColor || props.resolveAgentColor?.(name);
  return color ? { color } : undefined;
}

function agentValueStyle(id: unknown) {
  const agent = findAgent(id);
  return resolveAgentStyle(agent?.id, agent?.color);
}

function agentOptionNameStyle(agent: AgentOption) {
  return resolveAgentStyle(agent.id, agent.color);
}

function findModelOption(id: unknown): ModelOption | undefined {
  if (id == null) return undefined;
  return (props.modelOptions ?? []).find((m) => m.id === id);
}

const thinkingChoices = computed<ThinkingChoice[]>(() =>
  (props.thinkingOptions ?? []).map((option) => ({
    key: option ?? '__default',
    value: option,
    label: option === undefined ? '<default>' : option,
  })),
);

const selectedThinkingChoice = computed<ThinkingChoice | undefined>(() =>
  thinkingChoices.value.find((option) => option.value === props.selectedThinking),
);

const thinkingKeyValue = computed({
  get: () => selectedThinkingChoice.value?.key,
  set: (key: string) => {
    const choice = thinkingChoices.value.find((c) => c.key === key);
    emit('update:selected-thinking', choice?.value);
  },
});

function findThinkingChoice(key: unknown): ThinkingChoice | undefined {
  if (key == null) return undefined;
  return thinkingChoices.value.find((c) => c.key === key);
}

function thinkingValueStyle(key: unknown) {
  const choice = findThinkingChoice(key);
  if (!choice || choice.value === undefined) return undefined;
  return { color: '#f59e0b' };
}

const groupedModelOptions = computed(() => {
  const grouped = new Map<string, { providerID: string; label: string; models: ModelOption[] }>();
  const models = (props.modelOptions ?? []).map((model) => ({
    ...model,
    displayName: model.displayName || model.label,
  }));
  models.forEach((model) => {
    const providerID = model.providerID?.trim() || 'unknown';
    const providerLabel = model.providerLabel?.trim() || providerID;
    const existing = grouped.get(providerID);
    if (existing) {
      existing.models.push(model);
      return;
    }
    grouped.set(providerID, {
      providerID,
      label: providerLabel,
      models: [model],
    });
  });
  return Array.from(grouped.values());
});

function matchesQuery(query: string, ...fields: (string | undefined)[]) {
  const terms = query.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return false;
  return terms.every((term) => fields.some((field) => field?.toLowerCase().includes(term)));
}

const filteredGroupedModelOptions = computed(() => {
  const query = modelSearchQuery.value.trim().toLowerCase();
  if (!query) return groupedModelOptions.value;
  return groupedModelOptions.value
    .map((group) => {
      const models = group.models.filter((model) =>
        matchesQuery(query, model.displayName, model.modelID, model.providerID, group.label),
      );
      if (models.length === 0) return null;
      return { ...group, models };
    })
    .filter((group): group is NonNullable<typeof group> => group !== null);
});

function focus() {
  textareaRef.value?.focus();
}

function reset() {
  historyOpen.value = false;
  favoritesOpen.value = false;
  modelSearchQuery.value = '';
}

defineExpose({ focus, reset, trackedParts, clearTrackedParts });

const inputMessageStyle = computed(() => {
  if (!props.agentColor) return undefined;
  const color = props.agentColor;
  // Tint the background with agent color at low opacity
  if (color.startsWith('#') && color.length === 7) {
    return { '--agent-tint': `${color}18` }; // ~0.09 alpha overlay
  }
  return undefined;
});
</script>

<style scoped>
.input-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  color: #e2e8f0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
}

.input-message {
  width: 100%;
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  overflow: visible;
  background-color: rgba(15, 23, 42, 0.92);
  background-image: linear-gradient(var(--agent-tint, transparent), var(--agent-tint, transparent));
  border: 1px solid #334155;
  border-radius: 12px;
  box-sizing: border-box;
  box-shadow: 0 12px 32px rgba(2, 6, 23, 0.45);
}

.input-message:has(.input-textarea:disabled) {
  opacity: 0.6;
}

.input-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 4px 8px 8px;
  border-top: 1px solid rgba(51, 65, 85, 0.35);
  flex: 0 0 auto;
}

.input-selects {
  display: flex;
  flex: 0 1 auto;
  min-width: 0;
  gap: 4px;
  flex-wrap: wrap;
  align-items: center;
}

.input-selects .input-control {
  height: 28px;
}

.input-dropdown-root {
  width: 100%;
}

.input-field {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.input-field.compact {
  flex: 0 0 auto;
  min-width: 0;
}

:deep(.input-control) {
  width: 100%;
  background: transparent;
  color: #94a3b8;
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 4px 8px;
  font-size: 11px;
  font-family: inherit;
  outline: none;
  box-sizing: border-box;
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s;
}

:deep(.input-control):hover:not(:disabled) {
  background: rgba(51, 65, 85, 0.35);
  color: #e2e8f0;
}

:deep(.input-control):focus-visible {
  outline: none;
}

:deep(.input-dropdown-button) {
  height: 28px;
}

:deep(.input-dropdown-popup) {
  /* Always open upward since input toolbar is at the bottom */
  top: auto;
  bottom: anchor(top);
  margin-top: 0;
  margin-bottom: 6px;
  position-try-fallbacks: none;
  max-height: 280px;
  outline: none;
}

:deep(.input-dropdown-popup:has(.agent-dropdown-item)) {
  min-width: 320px;
}

:deep(.input-dropdown-popup:has(.model-picker)) {
  overflow: hidden;
}

.dropdown-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dropdown-empty {
  padding: 6px 8px;
  font-size: 12px;
  color: #94a3b8;
}

.dropdown-item-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.agent-dropdown-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  min-width: 0;
}

.agent-dropdown-name {
  font-size: 12px;
  color: #e2e8f0;
  line-height: 1.2;
}

.agent-dropdown-description {
  font-size: 10px;
  color: #94a3b8;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.model-button-label {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  line-height: 1.15;
  text-align: left;
  align-self: flex-start;
}

.model-button-provider {
  position: fixed;
  font-size: 9px;
  color: #94a3b8;
  white-space: nowrap;
  text-overflow: ellipsis;
  transform: translate(-3px, -11px);
}

.model-button-name {
  font-size: 12px;
  color: #e2e8f0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.model-picker {
  display: flex;
  flex-direction: column;
  max-height: calc(280px - 12px);
  overflow: hidden;
  margin: -6px;
  padding: 6px;
}

.model-picker-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}

.model-search {
  flex: 0 0 auto;
  padding: 0 0 4px;
}

.model-search :deep(.ui-dropdown-search-input) {
  border-radius: 6px;
  font-size: 11px;
  font-family: inherit;
  padding: 4px 6px;
}

.model-dropdown-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  min-width: 0;
}

.model-dropdown-name {
  font-size: 12px;
  color: #e2e8f0;
  line-height: 1.2;
}

.model-dropdown-path {
  font-size: 10px;
  color: #94a3b8;
  line-height: 1.2;
}

.input-textarea:disabled {
  opacity: 0.6;
}

.input-textarea {
  resize: none;
  min-height: 1em;
  font-size: 14px;
  line-height: 1.5;
  display: block;
  width: 100%;
  flex: 1 1 auto;
  height: auto;
  position: relative;
  z-index: 1;
  border: none;
  border-radius: inherit;
  background: transparent;
  color: #e2e8f0;
  outline: none;
  padding: 12px 16px;
  box-sizing: border-box;
  font-family: inherit;
}

.file-input {
  display: none;
}

.attachment-list {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 6px;
  width: 100%;
  padding: 6px 8px 8px;
  border-top: 1px solid #1e293b;
  box-sizing: border-box;
  max-height: 45%;
  overflow: auto;
  flex: 0 0 auto;
}

.attachment-item {
  display: flex;
  align-items: center;
  flex: 0 1 250px;
  max-width: 250px;
  min-width: 0;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid #1e293b;
  background: rgba(2, 6, 23, 0.6);
  box-sizing: border-box;
}

.attachment-thumb {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  border: 1px solid #334155;
  object-fit: cover;
  background: #0b1320;
}

.attachment-thumb.clickable {
  cursor: pointer;
}

.attachment-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1 1 auto;
  min-width: 0;
}

.attachment-name {
  font-size: 12px;
  color: #e2e8f0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.attachment-type {
  font-size: 10px;
  color: #94a3b8;
}

.attachment-remove {
  background: #1e293b;
  color: #e2e8f0;
  border: 1px solid #334155;
  border-radius: 6px;
  padding: 4px;
  font-size: 10px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.command-dropdown-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 0;
  overflow: visible;
  pointer-events: none;
}
.command-dropdown-wrapper :deep(.ui-dropdown-menu) {
  pointer-events: auto;
}

:deep(.command-popup) {
  /* Open upward instead of downward */
  top: auto;
  bottom: anchor(top);
  margin-top: 0;
  margin-bottom: 8px;
  max-height: 220px;
}

:deep(.command-popup) .ui-dropdown-item[aria-selected='true'] {
  background: rgba(59, 130, 246, 0.2);
  border: 1px solid rgba(59, 130, 246, 0.45);
}

.command-dropdown-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  min-width: 0;
}
.command-name {
  font-size: 12px;
  color: #e2e8f0;
  line-height: 1.2;
}
.command-desc {
  font-size: 10px;
  color: #94a3b8;
  line-height: 1.2;
}

.at-dropdown-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 0;
  overflow: visible;
  pointer-events: none;
}
.at-dropdown-wrapper :deep(.ui-dropdown-menu) {
  pointer-events: auto;
}

:deep(.at-popup) {
  /* Open upward instead of downward */
  top: auto;
  bottom: anchor(top);
  margin-top: 0;
  margin-bottom: 8px;
  max-height: 300px;
}

:deep(.at-popup) .ui-dropdown-item[aria-selected='true'] {
  background: rgba(59, 130, 246, 0.2);
  border: 1px solid rgba(59, 130, 246, 0.45);
}

.at-dropdown-item {
  display: flex;
  align-items: baseline;
  gap: 8px;
  width: 100%;
  min-width: 0;
  overflow: hidden;
}
.at-agent-item {
  align-items: center;
}
.at-agent-name {
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  flex-shrink: 0;
}
.at-agent-description {
  font-size: 10px;
  color: #64748b;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.file-dropdown-item {
  display: flex;
  align-items: baseline;
  gap: 8px;
  width: 100%;
  min-width: 0;
  overflow: hidden;
}
.file-basename {
  font-size: 12px;
  color: #e2e8f0;
  line-height: 1.2;
  flex-shrink: 0;
}
.file-directory {
  font-size: 10px;
  color: #64748b;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.file-dropdown-item.is-directory .file-basename {
  color: #94a3b8;
}

.history-dropdown-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 0;
  overflow: visible;
  pointer-events: none;
}

.history-dropdown-wrapper :deep(.ui-dropdown-menu) {
  pointer-events: auto;
}

:deep(.history-popup) {
  /* Open upward instead of downward */
  top: auto;
  bottom: anchor(top);
  margin-top: 0;
  margin-bottom: 6px;
  max-height: 50vh;
  overflow: auto;
  /* Match input panel background */
  background: rgba(15, 23, 42, 0.92);
  border: 1px solid #334155;
  outline: none;
  box-shadow: 0 -8px 24px rgba(2, 6, 23, 0.5);
  box-sizing: border-box;
}

:deep(.history-popup) .ui-dropdown-item {
  /* Match thread-block style */
  background: rgba(2, 6, 23, 0.6);
  border: 1px solid #1e293b;
  border-radius: 10px;
  padding: 8px;
}

:deep(.history-popup) .ui-dropdown-item + .ui-dropdown-item {
  margin-top: 4px;
}

:deep(.history-popup) .ui-dropdown-item[aria-selected='true'],
:deep(.history-popup) .ui-dropdown-item:hover {
  background: rgba(30, 41, 59, 0.7);
  border-color: #475569;
}

.history-item {
  border-left: 3px solid #334155;
  padding-left: 8px;
  flex: 1 1 auto;
  min-width: 0;
}

.history-item-text {
  font-size: 12px;
  color: #e2e8f0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-all;
  white-space: pre-wrap;
}

.history-item-target {
  font-size: 10px;
  font-weight: 600;
  margin-top: 4px;
  opacity: 0.92;
  display: flex;
  align-items: baseline;
  gap: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-target-agent,
.history-target-model,
.history-target-provider,
.history-target-separator,
.history-target-variant {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-target-model {
  color: #f8fafc;
}

.history-target-provider {
  color: #94a3b8;
}

.history-target-separator {
  color: #94a3b8;
}

.history-target-variant {
  color: #f59e0b;
}

.history-action-button {
  flex: 0 0 auto;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.history-action-button:hover {
  color: #4ade80;
  background: rgba(34, 197, 94, 0.14);
  border-color: rgba(34, 197, 94, 0.3);
}

.history-action-button.is-favorited {
  color: #4ade80;
}

.history-action-button.remove:hover {
  color: #f87171;
  background: rgba(248, 113, 113, 0.14);
  border-color: rgba(248, 113, 113, 0.3);
}

.input-button {
  background: transparent;
  color: #94a3b8;
  border: 1px solid transparent;
  border-radius: 8px;
  width: 28px;
  height: 28px;
  padding: 0;
  font-size: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition:
    background 0.15s,
    color 0.15s;
}

.input-button:hover:not(:disabled) {
  background: rgba(51, 65, 85, 0.35);
  color: #e2e8f0;
}

.input-button:disabled {
  opacity: 0.6;
  cursor: default;
}

.input-button.primary {
  background: rgba(37, 99, 235, 0.2);
  border-color: transparent;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  color: #60a5fa;
}

.input-button.primary:hover:not(:disabled) {
  background: rgba(37, 99, 235, 0.35);
  color: #93bbfd;
}

.input-button.stop {
  background: rgba(220, 38, 38, 0.2);
  border-color: transparent;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  color: #f87171;
}

.input-button.stop:hover:not(:disabled) {
  background: rgba(220, 38, 38, 0.35);
  color: #fca5a5;
}

.input-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  flex: 0 0 auto;
}

.suppress-button {
}

.suppress-button.active {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

.suppress-button.active:hover {
  background: rgba(239, 68, 68, 0.35);
  color: #fca5a5;
}

.bookmark-button {
  position: relative;
}

.bookmark-button:hover:not(:disabled) {
  background: rgba(34, 197, 94, 0.15);
  color: #4ade80;
}

.bookmark-toast {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%);
  background: rgba(15, 23, 42, 0.95);
  color: #4ade80;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(34, 197, 94, 0.35);
  box-shadow: 0 4px 12px rgba(2, 6, 23, 0.5);
  pointer-events: none;
}

.bookmark-toast-enter-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}

.bookmark-toast-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}

.bookmark-toast-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(4px);
}

.bookmark-toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-4px);
}
</style>
