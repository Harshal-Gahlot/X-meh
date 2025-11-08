// This runs when the popup window is opened
document.addEventListener('DOMContentLoaded', () => {
	const modeSelect = document.getElementById('mode-select');

	// 1. Load the user's saved mode from storage and set the dropdown to match it
	chrome.storage.local.get(['x-meh-mode'], (result) => {
		if (result['x-meh-mode']) {
			modeSelect.value = result['x-meh-mode'];
		}
	});

	// 2. Listen for when the user changes the dropdown
	modeSelect.addEventListener('change', () => {
		const selectedMode = modeSelect.value;

		// 3. Save the new mode to chrome.storage
		chrome.storage.local.set({ 'x-meh-mode': selectedMode }, () => {
			console.log(`X-meh mode saved as: ${selectedMode}`);
		});
	});
});