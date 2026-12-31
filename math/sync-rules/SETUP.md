# Sync between devices

Sync is on. It uses a free Firestore database, with billing off, in the project named in `../sync-config.js`. The database does not check the key: the rules in this folder and each player's secret code are what protect the data. Changing `firestore.rules` here changes nothing online until it is published in the Firebase console, which can take 10 minutes to reach every server.

To set it up again in another project:

1. Sign in at https://console.firebase.google.com and create a project. Analytics can be off.
2. Open Firestore Database and create a database in production mode. Pick a nearby location; it cannot be changed later.
3. On the Rules tab, replace everything with the contents of `firestore.rules` from this folder and press Publish. Players can sync at once; the creator page needs the steps below.
4. In Project settings, under Your apps, add a web app. Copy `projectId` and `apiKey` into `../sync-config.js`. Both are meant to be public.

Never put a service account file or a private key in this repository.

A player's full name and progress are encrypted on the device before they are sent. The key comes from the username and secret code, so a lost code cannot be recovered once no device has the player.

## Creator page

`math/admin.html` shows how many players exist, who logs in and how much they play. `math/admin.html?demo` shows it with made-up players. To turn it on:

1. In the Firebase console, open Authentication, then Sign-in method, and enable Email/Password.
2. On the Users tab, add one user with your email and a strong password that you use nowhere else.
3. If the web key is limited to certain APIs (Google Cloud console, Credentials), allow Identity Toolkit API and Token Service API as well as Cloud Firestore API. Otherwise sign-in is refused.
4. Sign in on the creator page. It shows the rules with your account's id filled in. Copy them, publish them on the Rules tab of Firestore Database, and press Try again.

Do not commit the rules with the id filled in. When the rules change, open the creator page's copy again or fill in the id by hand, or the page stops working.

What is kept for each player, unencrypted but readable only by the creator's account: username, last seen, and the number of log-ins and rounds by day and by subject. A username contains a first name. Full names, answers and progress stay encrypted.

Sync, counting and sign-in work only on the live site: `../sync-config.js` turns them off in test browsers and on any other address. If the site moves, change the address there. To test sync, serve another `sync-config.js` that points to a Firestore emulator.
