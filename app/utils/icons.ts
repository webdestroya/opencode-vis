/**
 * Local icon registry.
 *
 * All icons are bundled at build time via per-icon ES module imports from
 * @iconify/icons-lucide and @iconify/icons-ph. Two icons (ellipsis-vertical
 * and message-circle-plus) are not available in the per-icon package so their
 * SVG data is inlined directly.
 *
 * Remote API fetching is fully disabled -- the app never contacts
 * api.iconify.design at runtime.
 */
import { addIcon, addAPIProvider } from '@iconify/vue';

// --- Lucide icons (per-icon ES module imports) ---
import archive from '@iconify/icons-lucide/archive';
import arrowDown from '@iconify/icons-lucide/arrow-down';
import arrowUp from '@iconify/icons-lucide/arrow-up';
import bell from '@iconify/icons-lucide/bell';
import bellRing from '@iconify/icons-lucide/bell-ring';
import bookmark from '@iconify/icons-lucide/bookmark';
import bookmarkPlus from '@iconify/icons-lucide/bookmark-plus';
import brain from '@iconify/icons-lucide/brain';
import check from '@iconify/icons-lucide/check';
import chevronDown from '@iconify/icons-lucide/chevron-down';
import chevronLeft from '@iconify/icons-lucide/chevron-left';
import chevronRight from '@iconify/icons-lucide/chevron-right';
import clock from '@iconify/icons-lucide/clock';
import dollarSign from '@iconify/icons-lucide/dollar-sign';
import eye from '@iconify/icons-lucide/eye';
import eyeOff from '@iconify/icons-lucide/eye-off';
import folder from '@iconify/icons-lucide/folder';
import folderOpen from '@iconify/icons-lucide/folder-open';
import gauge from '@iconify/icons-lucide/gauge';
import gitBranch from '@iconify/icons-lucide/git-branch';
import gitBranchPlus from '@iconify/icons-lucide/git-branch-plus';
import gitMerge from '@iconify/icons-lucide/git-merge';
import github from '@iconify/icons-lucide/github';
import globe from '@iconify/icons-lucide/globe';
import keyboard from '@iconify/icons-lucide/keyboard';
import logOut from '@iconify/icons-lucide/log-out';
import packageIcon from '@iconify/icons-lucide/package';
import paperclip from '@iconify/icons-lucide/paperclip';
import pencil from '@iconify/icons-lucide/pencil';
import refreshCw from '@iconify/icons-lucide/refresh-cw';
import search from '@iconify/icons-lucide/search';
import send from '@iconify/icons-lucide/send';
import settings from '@iconify/icons-lucide/settings';
import terminal from '@iconify/icons-lucide/terminal';
import timer from '@iconify/icons-lucide/timer';
import trash2 from '@iconify/icons-lucide/trash-2';
import upload from '@iconify/icons-lucide/upload';
import x from '@iconify/icons-lucide/x';

// --- Lucide icons not available in per-icon package (inlined SVG data) ---
const ellipsisVertical = {
  body: '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></g>',
  width: 24,
  height: 24,
};

const messageCirclePlus = {
  body: '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092a10 10 0 1 0-4.777-4.719M8 12h8m-4-4v8"/>',
  width: 24,
  height: 24,
};

// --- Phosphor icons ---
import stopFill from '@iconify/icons-ph/stop-fill';

// --- Register all icons ---
addIcon('lucide:archive', archive);
addIcon('lucide:arrow-down', arrowDown);
addIcon('lucide:arrow-up', arrowUp);
addIcon('lucide:bell', bell);
addIcon('lucide:bell-ring', bellRing);
addIcon('lucide:bookmark', bookmark);
addIcon('lucide:bookmark-plus', bookmarkPlus);
addIcon('lucide:brain', brain);
addIcon('lucide:check', check);
addIcon('lucide:chevron-down', chevronDown);
addIcon('lucide:chevron-left', chevronLeft);
addIcon('lucide:chevron-right', chevronRight);
addIcon('lucide:clock', clock);
addIcon('lucide:dollar-sign', dollarSign);
addIcon('lucide:ellipsis-vertical', ellipsisVertical);
addIcon('lucide:eye', eye);
addIcon('lucide:eye-off', eyeOff);
addIcon('lucide:folder', folder);
addIcon('lucide:folder-open', folderOpen);
addIcon('lucide:gauge', gauge);
addIcon('lucide:git-branch', gitBranch);
addIcon('lucide:git-branch-plus', gitBranchPlus);
addIcon('lucide:git-merge', gitMerge);
addIcon('lucide:github', github);
addIcon('lucide:globe', globe);
addIcon('lucide:keyboard', keyboard);
addIcon('lucide:log-out', logOut);
addIcon('lucide:message-circle-plus', messageCirclePlus);
addIcon('lucide:package', packageIcon);
addIcon('lucide:paperclip', paperclip);
addIcon('lucide:pencil', pencil);
addIcon('lucide:refresh-cw', refreshCw);
addIcon('lucide:search', search);
addIcon('lucide:send', send);
addIcon('lucide:settings', settings);
addIcon('lucide:terminal', terminal);
addIcon('lucide:timer', timer);
addIcon('lucide:trash-2', trash2);
addIcon('lucide:upload', upload);
addIcon('lucide:x', x);

addIcon('ph:stop-fill', stopFill);

// --- Disable remote icon fetching entirely ---
addAPIProvider('', { resources: [] });
