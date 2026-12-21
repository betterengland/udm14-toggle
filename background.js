// Web Only Toggle — no-AI search on Google and Brave Search while switched on.
//
// How it works: network rules, active only while the switch is ON.
//   Rule 1 redirects any Google search page load to the same URL plus udm=14.
//   Rule 2 (higher priority) lets a Google search through untouched if it
//   already names a results tab (udm=… or tbm=…), so Images, News, Videos,
//   etc. still work and the redirect can never loop.
//   Rule 3 sends Brave Search (search.brave.com) to Brave's own locked no-AI
//   site (noai.search.brave.com), same query, minus any AI conversation id.

const SEARCH = '^https://www\\.google\\.com/search\\?';
const BRAVE = '^https://search\\.brave\\.com/search\\?';
const BRAVE_HOST = 'search.brave.com';
const BRAVE_NOAI_HOST = 'noai.search.brave.com';

const RULES = [
  {
    id: 1,
    priority: 1,
    action: {
      type: 'redirect',
      redirect: {
        transform: {
          queryTransform: { addOrReplaceParams: [{ key: 'udm', value: '14' }] }
        }
      }
    },
    condition: { regexFilter: SEARCH, resourceTypes: ['main_frame'] }
  },
  {
    id: 2,
    priority: 2,
    action: { type: 'allow' },
    condition: {
      regexFilter: SEARCH + '(.*&)?(udm|tbm)=',
      resourceTypes: ['main_frame']
    }
  },
  {
    id: 3,
    priority: 1,
    action: {
      type: 'redirect',
      redirect: {
        transform: {
          host: BRAVE_NOAI_HOST,
          queryTransform: { removeParams: ['conversation'] }
        }
      }
    },
    condition: { regexFilter: BRAVE, resourceTypes: ['main_frame'] }
  }
];
const RULE_IDS = RULES.map(r => r.id);

function iconSet(state) {
  const set = {};
  for (const size of [16, 32, 48, 128]) set[size] = `icons/${state}-${size}.png`;
  return set;
}

async function getEnabled() {
  const { enabled } = await chrome.storage.local.get('enabled');
  return enabled !== false; // on by default
}

async function apply(enabled) {
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: RULE_IDS,
    addRules: enabled ? RULES : []
  });
  await chrome.action.setIcon({ path: iconSet(enabled ? 'on' : 'off') });
  await chrome.action.setTitle({
    title: enabled ? 'Web Only: ON (click to turn off)' : 'Web Only: OFF (click to turn on)'
  });
}

// If the current tab is a search page, reload it in the new mode right away.
function refreshTab(tab, enabled) {
  if (!tab || !tab.url) return;
  let url;
  try { url = new URL(tab.url); } catch { return; }
  if (url.pathname !== '/search') return;

  // Brave Search: hop between the normal and no-AI sites.
  if (url.hostname === BRAVE_HOST || url.hostname === BRAVE_NOAI_HOST) {
    const target = enabled ? BRAVE_NOAI_HOST : BRAVE_HOST;
    if (url.hostname === target) return;
    url.hostname = target;
    url.searchParams.delete('conversation');
    chrome.tabs.update(tab.id, { url: url.toString() });
    return;
  }

  if (url.hostname !== 'www.google.com') return;
  const p = url.searchParams;
  if (enabled && !p.has('udm') && !p.has('tbm')) {
    p.set('udm', '14');
  } else if (!enabled && p.get('udm') === '14') {
    p.delete('udm');
  } else {
    return;
  }
  chrome.tabs.update(tab.id, { url: url.toString() });
}

chrome.action.onClicked.addListener(async (tab) => {
  const enabled = !(await getEnabled());
  await chrome.storage.local.set({ enabled });
  await apply(enabled);
  refreshTab(tab, enabled);
});

chrome.runtime.onInstalled.addListener(async () => apply(await getEnabled()));
chrome.runtime.onStartup.addListener(async () => apply(await getEnabled()));
