# Sync between devices

Sync is on. It uses a free Firestore database, with billing off, in the project named in `../sync-config.js`. The database does not check the key: the rules in this folder and each player's secret code are what protect the data. Changing `firestore.rules` here changes nothing online until it is published in the Firebase console, which can take 10 minutes to reach every server.

To set it up again in another project:

1. Sign in at https://console.firebase.google.com and create a project. Analytics can be off.
2. Open Firestore Database and create a database in production mode. Pick a nearby location; it cannot be changed later.
3. On the Rules tab, replace everything with the contents of `firestore.rules` from this folder and press Publish.
4. In Project settings, under Your apps, add a web app. Copy `projectId` and `apiKey` into `../sync-config.js`. Both are meant to be public.

Never put a service account file or a private key in this repository.

A player's name and progress are encrypted on the device before they are sent. The key comes from the username and secret code, so a lost code cannot be recovered once no device has the player.
