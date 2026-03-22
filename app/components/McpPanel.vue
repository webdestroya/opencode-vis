<template>
  <div class="mcp-panel">
    <div class="mcp-header">
      <button class="mcp-refresh-btn" title="Refresh MCP status" @click="$emit('refresh')">
        <Icon icon="lucide:refresh-cw" :width="12" :height="12" />
      </button>
    </div>
    <div v-if="loading" class="mcp-placeholder">Loading MCP servers...</div>
    <div v-else-if="entries.length === 0" class="mcp-placeholder">No MCP servers configured</div>
    <div v-else class="mcp-list">
      <div v-for="entry in entries" :key="entry.name" class="mcp-entry">
        <span class="mcp-dot" :style="{ background: dotColor(entry.status) }" />
        <div class="mcp-info">
          <span class="mcp-name">{{ entry.name }}</span>
          <span class="mcp-status-text" :class="statusClass(entry.status)">
            {{ statusLabel(entry) }}
          </span>
        </div>
        <button
          v-if="entry.status === 'needs_auth'"
          class="mcp-auth-btn"
          @click="$emit('auth-server', entry.name)"
        >
          Auth
        </button>
        <label class="mcp-toggle" @click.stop>
          <input
            type="checkbox"
            class="mcp-toggle-input"
            :checked="entry.status === 'connected'"
            @change="$emit('toggle-server', entry.name)"
          />
          <span class="mcp-toggle-track" />
        </label>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Icon } from '@iconify/vue';

type McpServerStatus = { status: string; error?: string };

const props = defineProps<{
  servers: Record<string, McpServerStatus>;
  loading: boolean;
}>();

defineEmits<{
  (event: 'toggle-server', name: string): void;
  (event: 'auth-server', name: string): void;
  (event: 'refresh'): void;
}>();

type McpEntry = { name: string; status: string; error?: string };

const entries = computed<McpEntry[]>(() => {
  return Object.entries(props.servers)
    .map(([name, info]) => ({
      name,
      status: (info as McpServerStatus).status,
      error: (info as McpServerStatus).error,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

function dotColor(status: string): string {
  switch (status) {
    case 'connected':
      return '#4ade80';
    case 'failed':
    case 'needs_client_registration':
      return '#f87171';
    case 'needs_auth':
      return '#fbbf24';
    case 'disabled':
    default:
      return '#64748b';
  }
}

function statusLabel(entry: McpEntry): string {
  switch (entry.status) {
    case 'connected':
      return 'Connected';
    case 'disabled':
      return 'Disabled';
    case 'failed':
      return `Error: ${entry.error || 'Unknown error'}`;
    case 'needs_auth':
      return 'Needs authentication';
    case 'needs_client_registration':
      return `Error: ${entry.error || 'Needs client registration'}`;
    default:
      return entry.status;
  }
}

function statusClass(status: string): string {
  switch (status) {
    case 'connected':
      return 'mcp-status-ok';
    case 'failed':
    case 'needs_client_registration':
      return 'mcp-status-error';
    case 'needs_auth':
      return 'mcp-status-warn';
    default:
      return 'mcp-status-muted';
  }
}
</script>

<style scoped>
.mcp-panel {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
}

.mcp-header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 4px;
}

.mcp-refresh-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 1px solid rgba(100, 116, 139, 0.35);
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
}

.mcp-refresh-btn:hover {
  background: rgba(30, 41, 59, 0.6);
  color: #e2e8f0;
}

.mcp-placeholder {
  font-size: 11px;
  color: #64748b;
  text-align: center;
  padding: 24px 8px;
}

.mcp-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mcp-entry {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 6px;
}

.mcp-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.mcp-info {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1;
}

.mcp-name {
  font-size: 12px;
  font-weight: 500;
  color: #e2e8f0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mcp-status-text {
  font-size: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mcp-status-ok {
  color: rgba(74, 222, 128, 0.7);
}

.mcp-status-error {
  color: rgba(248, 113, 113, 0.8);
}

.mcp-status-warn {
  color: rgba(251, 191, 36, 0.8);
}

.mcp-status-muted {
  color: #64748b;
}

.mcp-auth-btn {
  flex-shrink: 0;
  border: 1px solid rgba(251, 191, 36, 0.5);
  border-radius: 6px;
  background: rgba(120, 83, 9, 0.3);
  color: #fbbf24;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  padding: 2px 8px;
  cursor: pointer;
  line-height: 1.4;
}

.mcp-auth-btn:hover {
  background: rgba(120, 83, 9, 0.5);
}

.mcp-toggle {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  cursor: pointer;
  margin-left: auto;
}

.mcp-toggle-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.mcp-toggle-track {
  width: 28px;
  height: 16px;
  background: #334155;
  border-radius: 8px;
  position: relative;
  transition: background 0.2s;
}

.mcp-toggle-track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  background: #94a3b8;
  border-radius: 50%;
  transition:
    transform 0.2s,
    background 0.2s;
}

.mcp-toggle-input:checked + .mcp-toggle-track {
  background: #166534;
}

.mcp-toggle-input:checked + .mcp-toggle-track::after {
  transform: translateX(12px);
  background: #4ade80;
}
</style>
