// Where players are stored online. Both values are meant to be public: the rules in
// sync-rules/firestore.rules and each player's code protect the data. If they are empty, players stay on one device.
window.SYNC_CONFIG = {projectId: 'learning-meadow-824c0c', apiKey: 'AIzaSyBKj_o5ZUvmgpKlBrwN1HtKm4QWf5xuFlQ'};
// Test browsers and copies of the game elsewhere never reach the real players. A test that needs sync serves its own version of this file.
if (navigator.webdriver || location.hostname !== 'adamshor.github.io') window.SYNC_CONFIG = {};
