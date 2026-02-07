// Sofinco Cookie Manager - Background
const api = typeof browser !== 'undefined' ? browser : chrome;

console.log('Background loaded');

api.runtime.onInstalled.addListener(() => {
  api.storage.local.set({ theme: 'light' });
});

api.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'getTabs') {
    api.tabs.query({}).then(sendResponse);
    return true;
  }
  if (request.type === 'getCurrentTab') {
    api.tabs.query({ active: true, currentWindow: true }).then(sendResponse);
    return true;
  }
});

api.cookies.onChanged.addListener(() => {
  console.log('Cookies changed');
});
