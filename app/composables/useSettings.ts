import { ref, watch } from 'vue';
import { StorageKeys, storageGet, storageKey, storageSet } from '../utils/storageKeys';

function parseMaxThreads(raw: string | null): number {
  if (raw === null) return 20;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n >= 0 ? n : 20;
}

const enterToSend = ref(storageGet(StorageKeys.settings.enterToSend) === 'true');
const suppressAutoWindows = ref(storageGet(StorageKeys.settings.suppressAutoWindows) === 'true');
const showDirectoriesInMention = ref(
  storageGet(StorageKeys.settings.showDirectoriesInMention) === 'true',
);
const enableAltSessionSwitch = ref(
  storageGet(StorageKeys.settings.enableAltSessionSwitch) === 'true',
);
const enableAltProjectSwitch = ref(
  storageGet(StorageKeys.settings.enableAltProjectSwitch) === 'true',
);
const maxDisplayedThreads = ref(
  parseMaxThreads(storageGet(StorageKeys.settings.maxDisplayedThreads)),
);

watch(enterToSend, (value) => {
  storageSet(StorageKeys.settings.enterToSend, String(value));
});

watch(suppressAutoWindows, (value) => {
  storageSet(StorageKeys.settings.suppressAutoWindows, String(value));
});

watch(showDirectoriesInMention, (value) => {
  storageSet(StorageKeys.settings.showDirectoriesInMention, String(value));
});

watch(enableAltSessionSwitch, (value) => {
  storageSet(StorageKeys.settings.enableAltSessionSwitch, String(value));
});

watch(enableAltProjectSwitch, (value) => {
  storageSet(StorageKeys.settings.enableAltProjectSwitch, String(value));
});

watch(maxDisplayedThreads, (value) => {
  storageSet(StorageKeys.settings.maxDisplayedThreads, String(value));
});

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey(StorageKeys.settings.enterToSend)) {
      enterToSend.value = event.newValue === 'true';
    }
    if (event.key === storageKey(StorageKeys.settings.suppressAutoWindows)) {
      suppressAutoWindows.value = event.newValue === 'true';
    }
    if (event.key === storageKey(StorageKeys.settings.showDirectoriesInMention)) {
      showDirectoriesInMention.value = event.newValue === 'true';
    }
    if (event.key === storageKey(StorageKeys.settings.enableAltSessionSwitch)) {
      enableAltSessionSwitch.value = event.newValue === 'true';
    }
    if (event.key === storageKey(StorageKeys.settings.enableAltProjectSwitch)) {
      enableAltProjectSwitch.value = event.newValue === 'true';
    }
    if (event.key === storageKey(StorageKeys.settings.maxDisplayedThreads)) {
      maxDisplayedThreads.value = parseMaxThreads(event.newValue);
    }
  });
}

export function useSettings() {
  return {
    enterToSend,
    suppressAutoWindows,
    showDirectoriesInMention,
    enableAltSessionSwitch,
    enableAltProjectSwitch,
    maxDisplayedThreads,
  };
}
