# Type Test

Type Test is a typing-speed app for iOS and Android, built with React Native and Expo. It started as a simple words-per-minute test. For the final project it became a **typing coach**: it measures how fast you type, works out which keys slow you down, gives you practice made for those keys, lets you race a replay of your own best run, and keeps you coming back with daily goals and streaks.

<img width="2048" height="1536" alt="IMG_4722" src="https://github.com/user-attachments/assets/ee05e178-824d-4480-9800-c2eafb7cb706" />

## What the app does

### Typing tests (Projects 1 and 2)

- Timed tests (30s, 60s, 120s) or word-count tests (10, 30, 50 words)
- Random words, famous quotes, code snippets, or your own saved texts
- Live WPM, accuracy, error count and progress bar while you type
- Results screen with a personal-best badge and a chart of your last 7 tests
- History tab with summary cards, a WPM-over-time chart, swipe to delete and clear history
- Texts tab to write and save your own practice texts
- Settings for theme (system, light, dark), accent color, typing font size, haptics and shake-to-restart
- Shake your phone to restart a test (accelerometer), and a steadiness meter (gyroscope)

### New in the final project

**Weak-key analysis and drills**

- Every keystroke is recorded against the key you were supposed to press: whether you hit it, and how long it took since the previous key
- A new **Insights** tab shows a **keyboard heatmap** of your last 25 tests. You can switch it between *Accuracy* (keys you miss most) and *Speed* (keys that take longest to reach)
- A **Weakest keys** list ranks your 5 worst keys by miss rate and slowness, with the numbers behind each one
- **Practise weak keys** starts a drill made of words packed with those letters (for example, *quiz, puzzle, square* if Q and Z are weak). A separate list of drill words makes sure even rare letters like Q, Z, X and J have plenty of practice words
- The results screen shows the keys you missed most in that test

**Ghost race**

- Your best run for each setup is saved as a "ghost": the exact text plus a timeline of how far you had typed at every moment
- **Race your ghost** (on Home and on the results screen) replays that run on the same text. A grey cursor shows where your ghost is, and a banner says whether you are ahead or behind and by how many characters. On word-count tests the ghost also appears as a dot on the progress bar
- Results say whether you beat your ghost. If you did, your new run becomes the ghost

**Daily goals and streaks**

- Set a daily goal in Settings: a number of tests (3, 5 or 10) or minutes of typing (5, 10 or 15)
- Home shows a progress ring for today, your current and best streak, and the last 7 days at a glance
- A "Daily goal complete" banner appears on the result that finishes today's goal
- Nine **achievements** on the Insights tab (for example *Fifty club*, *Week warrior*, *Ghostbuster*, *Flawless*), with progress bars for the ones you haven't unlocked yet

## Wireframes

Sketches of the screens added or changed in the final project. The notes under each one say where data storage, context and reusable components come in.

![Wireframes for Home, Test, Results, Insights and Settings](docs/wireframes/overview.png)

| Home | Test (ghost race) | Results |
| --- | --- | --- |
| ![Home wireframe](docs/wireframes/home.png) | ![Test wireframe](docs/wireframes/test.png) | ![Results wireframe](docs/wireframes/results.png) |

| Insights | Settings |
| --- | --- |
| ![Insights wireframe](docs/wireframes/insights.png) | ![Settings wireframe](docs/wireframes/settings.png) |

Original screens from Project 1:

| Home | Test | Results |
| --- | --- | --- |
| <img width="250" alt="IMG_4723" src="https://github.com/user-attachments/assets/91803463-5c62-4e3b-9f37-aef9b149846b" /> | <img width="250" alt="IMG_4725" src="https://github.com/user-attachments/assets/d5f255ce-9997-4951-b204-23cf30f21c79" /> | <img width="250" alt="IMG_4724" src="https://github.com/user-attachments/assets/fd333784-adb7-40d0-9623-e130c88fd807" /> |

## How I applied the Human Interface Guidelines

**Clarity and hierarchy.** Each screen has one main job, and the layout makes that job obvious. Home leads with today's goal and ends with a single large *Start test* button pinned to the bottom, where your thumb already is. The results screen puts the WPM number first in large type, then shows extra cards only when they apply: the goal banner only on the test that finished the goal, the ghost card only after a race, and missed keys only if you missed any. On the Insights tab the data reads top to bottom as overview (streak and test count), then detail (heatmap and weakest keys), then action (a *Practise* button that names the exact keys it will drill). Text uses the system-style scale from `typography.ts` (large title, title, headline, body, caption), so the font size tells you how important something is. The typing text uses a monospaced font so letters line up and your eye can follow the cursor.

**Feedback and direct manipulation.** The HIG says an app should acknowledge every action, so the test screen responds to every keystroke. Correct letters turn solid, mistakes turn red with a tinted background so even a mistyped space is visible, and a light haptic buzz marks each error. The ghost race follows the same rule: the ghost's cursor moves through the text in real time, and a colored banner (green when you're ahead, red when you're behind) puts the race into words. Achievements show a progress bar while still locked so you can see how close you are. Color is never the only signal: the heatmap has a legend and is outlined around your weakest keys, the race banner spells out "3 chars ahead", and every stat has a text label.

**Consistency, accessibility and familiar patterns.** The app follows platform conventions instead of inventing new ones. It uses a bottom tab bar with SF Symbols on iOS and Material Symbols on Android, segmented controls for either/or choices (theme, goal type, heatmap metric), switches for on/off settings, and swipe-to-delete in History. Every button, segment and tab has a touch target of at least 44×44 points (`MIN_TOUCH` in `tokens.ts`). Everything is built from shared components (`Card`, `StatBox`, `KeyCap`, `SegmentedControl`, `AppButton`), so the same thing looks and behaves the same way everywhere. A `KeyCap` in the heatmap looks just like one in the weakest-keys list and on the results screen. All colors come from one light palette and one dark palette and follow the system appearance by default. Interactive elements have accessibility roles and labels, and summary views like the heatmap and the streak dots give VoiceOver a one-sentence description instead of dozens of separate items.

## How it's built

- **Expo Router** with file-based routes: a tab group (`src/app/(tabs)`) plus `test` and `result` screens that hide the tab bar
- **Reusable components** in `src/components`. Ones added for the final project: `KeyCap`, `KeyboardHeatmap`, `WeakKeyRow`, `GhostStatus`, `ProgressRing`, `StreakWeek`, `GoalCard` and `AchievementBadge`. `TypingDisplay` and `ProgressBar` gained ghost support
- **Context**: `SettingsContext` holds theme, accent, font size, feedback options and the daily goal. Every screen reads it through `useSettings` and `useTheme`
- **Local storage**: `expo-sqlite` for test results, custom texts, per-key stats (`key_stats`) and ghost runs (`ghost_runs`), with versioned migrations in `src/db/migrate.ts`. Settings are saved with `expo-sqlite/kv-store`
- **Device features**: accelerometer (shake to restart), gyroscope (steadiness meter) and haptics
- **Pure logic in `src/lib`**: key statistics, drill text generation, ghost timelines, goals and streaks, and achievements. This code has no React in it, so it is easy to unit test

## Extra packages

- `expo-font`, `@expo-google-fonts/jetbrains-mono`, `@expo-google-fonts/manrope`: monospaced typing font and UI font
- `expo-haptics`: vibration on mistakes, at the end of a test and on a new personal best
- `expo-sensors`: accelerometer and gyroscope
- `expo-sqlite`: local database and key-value storage
- `react-native-svg`: WPM charts and the goal progress ring
- `react-native-gesture-handler`, `react-native-reanimated`: swipe to delete and small animations
- `jest-expo`, `jest`: unit tests

## Tests

Unit tests in `src/lib/__tests__` cover the logic the new features depend on: per-key tallies and weakness ranking, heatmap scaling, drill text generation, ghost timeline lookup, streak counting (including month boundaries and missed days), and WPM math.

```bash
npm test
```

## Getting started

```bash
npm install
npx expo start
```

The database migrates itself on launch, so existing history from earlier versions is kept.

## Author

Austin Rager. Mobile Applications (SE-3010), Utah Tech University.
