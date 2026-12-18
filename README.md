# MEGSYRA Intern Companion App (P01)

React Native + Expo application for MEGSYRA Solutions, App Development, Domain ID `26T-M2-AD`.

## Features
- Local demo registration/login and basic input validation
- Intern profile display and editing
- Dashboard totals for total/completed/pending tasks
- Progress percentage and progress bar
- Add, edit, complete and delete tasks
- Internship Assistant with predefined keyword-based replies
- AsyncStorage persistence for account, profile and tasks

## Stack
React Native, JavaScript, Expo, React Hooks and `@react-native-async-storage/async-storage`.

## Run
Install Node.js LTS, then in this folder:

```bash
npm install
npx expo start
```

For web preview: `npx expo start --web`

## Publish to GitHub
Create an empty GitHub repository, extract this ZIP, open a terminal in the folder, then run:

```bash
git init
git add .
git commit -m "Initial commit: MEGSYRA Intern Companion App"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL.

## Notes and limitations
- Authentication is a local demonstration only, not secure production authentication. The sample stores a password locally for demo matching; use test credentials only.
- The assistant uses predefined keyword-based responses and is not connected to an external AI service.
- Data is stored locally with AsyncStorage. This project version does not include a remote database, cloud sync, REST API or push notifications.
- Production use requires secure server-side authentication and a backend database. Never store plaintext passwords in a production app.

## Project details
- Project ID: P01
- Project: MEGSYRA Intern Companion App
- Domain: App Development
- Domain ID: 26T-M2-AD
- Platform: React Native with Expo
