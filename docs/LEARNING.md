# Learning MRNY

One section per phase. Keep the files open next to it.

**How to study:** read phase 0, then 1 and 2 slowly. They hold most of the ideas. Phases 3 to 6 repeat the same pattern with new screens.

## The big picture: MVVM

| Layer | Where | Job | Must not |
|---|---|---|---|
| **Model** | `models/`, `domain/`, `data/` | Types, rules, storage | Know React screens |
| **ViewModel** | `features/*/use…ViewModel.ts` | State and actions of one screen, values turned into display text | Contain JSX or call Dexie |
| **View** | `features/*/…View.tsx`, `components/` | Draw what the ViewModel returns | Contain rules or load data |

Every screen works in the same circle:

1. The View calls its ViewModel: `const vm = useHistoryViewModel()`.
2. The ViewModel reads from a repository with `useLiveQuery`.
3. Pure functions in `domain/` calculate (streak, PRs, stats).
4. The ViewModel returns ready text such as `"46 min · 17 sets"`. The View draws it.
5. A tap calls a ViewModel action, which writes through a repository.
6. The database changed, so the live query runs again and the screen updates.

No code ever says "now refresh the screen". Step 6 does that.

**Interview sentence:** "Views are dumb, rules are pure functions, and only repositories know the database, so I can test each part alone."

---

## Phase 0: setup and deploy

**Built:** an installable web app (PWA) that opens offline and is published on every push.

| Layer | File | Job |
|---|---|---|
| Start | `index.html`, `src/main.tsx` | Show the logo, then start React and create the repositories |
| View | `src/App.tsx` | Which address shows which screen |
| ViewModel | `src/app/useAppViewModel.ts` | Start-up: loading, resume a running workout, which tab is active |
| Styles | `src/styles/tokens.css` | Every colour, size and font |
| Setup | `vite.config.ts`, `.github/workflows/deploy.yml` | Build, offline, deploy |

**Concepts**

- **Component:** a function that returns JSX (HTML-like syntax).
- **Service worker:** a script the browser runs separately from the page. It saves all files on the first visit and serves them without internet.
- **Manifest:** the app's name, icons and colours. `vite-plugin-pwa` generates it and the service worker.
- **`HashRouter`:** addresses look like `/mrny/#/history`. GitHub Pages only has one real page, and everything after `#` stays in the browser, so a reload never gives a 404.
- **CSS Modules:** class names in `*.module.css` are private to the files that import them.
- **CI/CD:** GitHub runs tests and build on each push. If one fails, nothing is published.

A new version downloads in the background. After a deploy, close and reopen MRNY once or twice to get it.

---

## Phase 1: data, exercises and workout days

**Built:** the database, 86 exercises, search, the exercise form and workout days.

| Layer | File | Job |
|---|---|---|
| Model | `src/models/types.ts` | What an exercise, session or set looks like |
| Model | `src/data/db.ts` | Tables, indexes and first-launch data |
| Model | `src/data/repositories/` | Read and write methods, one class per topic |
| Model | `src/domain/search.ts` | Search, ranking, icon suggestion |
| ViewModel | `useExerciseLibraryViewModel.ts`, `useExerciseFormViewModel.ts`, `useDayEditorViewModel.ts` | State of those screens |
| View | `ExerciseLibraryView.tsx`, `ExerciseFormView.tsx`, `DayEditorView.tsx` | Draw them |

**How the tables connect**

```mermaid
erDiagram
  TEMPLATE ||--o{ SESSION : "started from"
  SESSION ||--|{ SESSION_EXERCISE : has
  EXERCISE ||--o{ SESSION_EXERCISE : "used in"
  SESSION_EXERCISE ||--o{ SET : has
```

A session *copies* the exercise list of its workout day. Changing the day later never changes old workouts.

**Concepts**

- **IndexedDB and Dexie:** IndexedDB is the browser's database. Dexie makes it pleasant to use. The schema in `db.ts` lists only the fields you search by, not all fields.
- **Repository pattern:** the rest of the app calls `exercises.getAll()` and doesn't know Dexie exists.
- **Dependency injection:** `RepositoriesContext` hands the repositories to the ViewModels. Tests hand over ones with an in-memory database.
- **Pure function:** same input, same output, no side effects. `searchExercises(exercises, query)` is one, so its tests are short.
- **`normalize()`:** removes case and punctuation, so "pullup", "pull up" and "Pull-Up" match.
- **Union types:** `MuscleGroup` can only be one of a fixed list, so a typo is a compile error.
- **Archive instead of delete:** an exercise you hide stays in the database, because old workouts still point to it.

---

## Phase 2: Home and logging

**Built:** the home screen, the live workout, rest timer, PRs and the summary.

| Layer | File | Job |
|---|---|---|
| Model | `src/domain/sets.ts` | Pre-fill, reading typed numbers, PRs, best set |
| Model | `src/domain/restTimer.ts` | Is rest running, over or off? |
| Model | `src/data/repositories/SessionRepository.ts` | Everything about sessions and sets |
| ViewModel | `useSessionEditor.ts` | Editing exercises and sets, used by two screens |
| ViewModel | `useActiveWorkoutViewModel.ts` | Adds clock, rest, finish and discard |
| View | `ActiveWorkoutView.tsx`, `ExerciseCard.tsx`, `RestCard.tsx` | Draw it |

**What happens when you tick a set**

1. `ExerciseCard` calls `toggleSet(set)`.
2. The ViewModel checks `canComplete()`. Without reps the field is marked and nothing is saved.
3. `SessionRepository.setCompleted()` saves the tick and recalculates the PRs of that exercise, in one transaction.
4. The ViewModel saves the rest timer.
5. The live query fires. The row turns blue, or glows with "NEW PR".

**Concepts**

- **`useState` / `useEffect` / `useRef`:** remembered value that redraws / connection to something outside React / remembered value that does *not* redraw.
- **`useLiveQuery`:** runs a database query and runs it again when that data changes.
- **Transaction:** several writes that all succeed or all fail.
- **Store the end, not the countdown:** iOS freezes an app in the background, so a counter would stop. MRNY saves *when* rest ends and calculates what is left. The workout clock uses the start time the same way.
- **Discriminated union:** `RestState` is `running`, `over` or `off`. Only `running` has `secondsLeft`, and TypeScript checks that.
- **Wake Lock** keeps the screen on. **Web Audio** makes the beep, and iOS only allows it after a tap, so ticking a set "unlocks" it.

**Decisions**

- The first time you do an exercise sets the baseline. A PR needs something to beat.
- PRs are calculated from the whole history, so they stay right after you edit or delete an old workout.
- Empty weight means body weight and shows as "BW × 12".
- Weight and reps can be `null`. An empty field is not the same as zero.

---

## Phase 3: history

**Built:** calendar, session list, session detail, editing and deleting.

| Layer | File | Job |
|---|---|---|
| Model | `src/domain/weeks.ts`, `groupBy.ts`, `stats.ts` | Dates, grouping, totals |
| ViewModel | `useHistoryViewModel.ts` | Visible month, selected day, list |
| ViewModel | `useSessionDetailViewModel.ts`, `useSessionEditViewModel.ts` | One session: read, delete, edit |
| View | `HistoryView.tsx`, `SessionDetailView.tsx`, `SessionEditView.tsx` | Draw them |

**Concepts**

- **Derived state:** only `monthOffset` and `selectedDay` are stored. The list and totals are calculated from them, so they can never disagree.
- **Reuse through hooks:** editing an old workout uses the same `useSessionEditor` and `SessionEditor` as the live one.
- **URL parameters:** `/history/:id` gives the id through `useParams()`.
- **Lists and `key`:** React uses `key` to know which row is which.
- **Day keys:** "which day" is the text `2026-12-10` in local time. Comparing milliseconds would go wrong around midnight.

---

## Phase 4: progress

**Built:** week stats, sets per muscle, body weight and the exercise chart.

| Layer | File | Job |
|---|---|---|
| Model | `src/domain/stats.ts` | `weekStats`, `exerciseProgress`, `bodyWeightSummary` |
| Model | `src/domain/chart.ts` | Round numbers and month labels for the axes |
| ViewModel | `useProgressViewModel.ts`, `useExerciseProgressViewModel.ts` | Chosen week or range, display text |
| View | `ProgressView.tsx`, `ExerciseProgressView.tsx`, `components/TrendChart.tsx` | Draw them |

**Concepts**

- **Nothing calculated is stored.** Volume and stats come from the sets each time, so they are always right. The data is small enough for that to be fast.
- **Volume** = weight × reps, added up over completed sets.
- **Wrapping a library:** only `TrendChart` knows Recharts. Replacing the library would change one file.
- **One body weight per day:** the database has a unique index on the date, and logging again replaces the value.
- **Controlled input:** the field's text lives in React state, so "77,9" can be read as 77.9.

---

## Phase 5: streak and awards

**Built:** weekly streak, 31 awards and the celebration.

| Layer | File | Job |
|---|---|---|
| Model | `src/domain/streak.ts` | `computeStreak()` |
| Model | `src/domain/awards.ts` | The list, `evaluateAwards()`, `awardProgress()` |
| Model | `src/data/services/refreshAwards.ts` | Check the history, save new awards |
| ViewModel | `useAwardsViewModel.ts`, `useAwardUnlockedViewModel.ts` | Badge grid, celebration queue |
| View | `AwardsView.tsx`, `AwardUnlockedView.tsx`, `AwardBadge.tsx` | Draw them |

**Rules**

- The streak counts weeks (Saturday to Friday since 1.4.0) in which you hit your goal. The current week can't break it before Friday ends.
- Each goal is stored with the week it starts in. Changing your goal today doesn't change old weeks.
- An earned award stays earned, even if you delete a workout.

**Concepts**

- **Data-driven design:** awards are a list of objects. A new one is mostly a new entry, not new code.
- **Idempotent:** running `refreshAwards` twice gives nothing extra. The database also refuses a second copy of an award.
- **`Map`:** finds a value by key, for example the date of an award by its id.
- **SVG and CSS animation:** the badge is drawn with polygons. The confetti is pure CSS and stays still when "Reduce Motion" is on.

---

## Phase 6: backup, settings and polish

**Built:** settings, export and import, warnings and an error screen.

| Layer | File | Job |
|---|---|---|
| Model | `src/domain/backup.ts` | Create a backup, check one completely |
| Model | `src/data/repositories/BackupRepository.ts` | Read everything, replace everything |
| Model | `src/data/services/` | Share sheet, sound, wake lock, storage |
| ViewModel | `useSettingsViewModel.ts` | Settings and the import steps |
| View | `SettingsView.tsx`, `components/ErrorScreen.tsx` | Draw them |

**How import stays safe**

1. Read the file as text.
2. `parseBackup()` checks every field and every link between tables. One problem rejects the whole file.
3. You see what is inside and confirm.
4. `replaceAll()` runs in one transaction. If it fails, the old data is still there.

**Concepts**

- **`unknown` instead of `any`:** a file can contain anything. `unknown` forces you to check it before use.
- **Result type:** `parseBackup` returns `{ ok: true, backup }` or `{ ok: false, error }`, so the caller can't forget the error.
- **Schema version:** the database and backups carry a version number. To change the tables, add `version(2)` with an `upgrade` and keep `version(1)`. Dexie then converts existing data.
- **User activation:** iOS opens the share sheet only right after a tap. So the data is loaded before you tap Export.
- **Error boundary:** `ErrorScreen` catches crashes while drawing. It is the only class component, because React has no hook for it.

**A real bug to learn from:** `useLayoutEffect(() => window.scrollTo(0, 0))` returned the result of `scrollTo`. React treats whatever an effect returns as its clean-up function. In the test browser that result was not a function, so the app crashed on every screen change. The fix was curly braces, so the effect returns nothing. Type checks and unit tests had passed. Only using the real app showed it.

---

## Update 1.0.1: smoother motion

**Built:** softer movement everywhere: sheets, screens, tabs, ticked sets, the rest card, bars and badges.

| File | Job |
|---|---|
| `src/styles/tokens.css` | Three durations and two easing curves, shared by the whole app |
| `src/styles/global.css` | Button feedback, and "Reduce Motion" for everything |
| `src/components/sheetExit.ts` | Lets a closed sheet slide away |

**Concepts**

- **Easing:** how speed changes during a movement. `--ease-settle` starts fast and slows down gently, so nothing stops with a jolt.
- **Transition or animation:** a transition moves between two states of an element that stays. An animation with `@keyframes` also works for an element that has just appeared.
- **Exit animations are the hard part:** React removes a closed sheet at once, so nothing is left to animate. `sheetExit.ts` puts a lifeless copy in its place. The tap still acts immediately, and only the picture is slow.
- **Animating height:** CSS can't animate to `height: auto`. The rest card uses a grid row from `0fr` to `1fr` instead.
- **Cheap properties:** `transform` and `opacity` are the smoothest to animate, because the browser doesn't need to calculate the layout again.

---

## Update 1.1.0: log a forgotten workout

**Built:** adding a past workout, a Remove set button, and 4 sets for new exercises.

| Layer | File | Job |
|---|---|---|
| Model | `SessionRepository.logPast()` | Creates the workout with last time's sets already ticked |
| ViewModel | `useLogPastViewModel.ts` | Date, list of days, create |
| ViewModel | `useSessionEditViewModel.ts` | Now also finishes a draft |
| View | `LogPastSheet.tsx` | Draws the sheet |

**Concepts**

- **State machine:** a session is `active` (training now), `draft` (a past workout you are filling in) or `finished`. Stats, streak and awards read only `finished`, so a half-filled draft counts nowhere.
- **No migration needed:** `status` was already indexed and only got a new possible value. A new table or index would need `version(2)`.
- **State in the address:** `/history?log=2026-12-09` opens the sheet for that day. Home can link to it without knowing how History works.
- **Reuse:** the draft uses the same edit screen as an old workout. Only the title, hint and Cancel differ.

---

## Update 1.2.0: opening animation

**Built:** the logo zooms in, and the two dumbbells of the N pull the Workout screen open.

| File | Job |
|---|---|
| `src/components/Intro.tsx` | Draws the logo in two halves and reports when the animation is over |
| `src/components/Intro.module.css` | The whole timeline |
| `src/app/useAppViewModel.ts` | Decides *if* it plays: not when a workout is running |

**Concepts**

- **Timeline with delays:** every part has its own `animation-delay`. Together they look like one film.
- **Seamless start:** the first frame looks exactly like the launch logo in `index.html`, so you can't see where one ends and the other begins.
- **Draw big, start small:** enlarging a small picture can make it blurry. The logo is drawn at 9 times its size and starts scaled down to 1/9.
- **`finished` promises:** the browser tells us when all animations are over. No timer has to guess the duration, and with "Reduce Motion" it is over at once.
- **Drawing a line away:** `stroke-dasharray` and `stroke-dashoffset` make the bar of the N slide out of view.

---

## Update 1.3.0: native feel, grips and hold to start

**Built:** spring motion, rolling numbers, cable grips with their own history, − / + buttons, a "hold to start" screen, and the three strands behind the app.

| File | Job |
|---|---|
| `src/models/grips.ts` | The master list of attachments, and which grips each exercise has |
| `src/domain/grips.ts` | Rules: which grip is selected first, and how old data gets a grip |
| `src/data/db.ts` | Version 2 of the database, with the upgrade |
| `src/data/repositories/GripRepository.ts` | Saves my own grips |
| `src/features/grips/` | The dropdown and the "Add a grip" sheet |
| `src/features/workout/useSessionEditor.ts` | Optimistic saving, the current set, the grip options |
| `src/features/workout/StartGate.tsx` + `src/components/HoldButton.tsx` | The dimmed screen with the Start button |
| `src/components/Pressable.tsx` | One button for the whole app, so every tap springs the same way |
| `src/app/usePageTransition.ts` | Page changes with the View Transitions API |
| `src/components/Background.tsx` | The three strands |

**Concepts**

- **Database migration:** a phone with version 1 gets upgraded once. New exercises are added and old cable logs get the first grip of their exercise, because nobody knows which one was used. `grips.test.ts` builds a real version 1 database and checks that nothing is lost. Old backup files go through the same two functions.
- **History per exercise + grip:** a PR used to compare all sets with the same `exerciseId`. Now `gripId` must be the same too. `findPRs` itself didn't change: it only gets a smaller list.
- **Optimistic UI:** `useSessionEditor` keeps the last changes in `changed` and lays them over what the database says. So the screen reacts at once. If saving fails, the change is taken out again and a message appears.
- **Prepare, then begin:** `prepare()` builds a workout in memory, `begin()` saves it. That's why nothing is stored when I leave the dimmed screen without starting.
- **Only `transform` and `opacity` move:** the graphics chip can do those alone. Changing `width` or `height` makes the browser lay out the whole page again in every frame. The progress bars are therefore full width and *pushed* out of their track. Exceptions: the goal ring and the bar of the N in the opening animation, which are drawn SVG lines.
- **`layout="position"`:** when the − / + panel opens, the rows below are already in their new place. Motion moves them back with `transform` and lets them glide forward (this trick is called FLIP).
- **A picture of the old page:** View Transitions need the old page to still be there when the browser takes its picture. So `usePageTransition` returns the page to *show*, one frame behind the address.
- **Text in an input can't roll:** while nobody types, `NumberInput` makes its text see-through and draws a `NumberFlow` number on top.
- **Reduce Motion:** `MotionConfig reducedMotion="user"` switches off movement in Motion, NumberFlow does it by itself, a CSS rule covers the rest, and page transitions are skipped. Holding Start still takes 1 second, but the fill fades in instead of rising.

**Questions I might get**

- *Why not calculate the PRs while drawing the screen?* They are needed in history, awards and the summary. Saving `isPR` with the set means the rule runs in one place, after each change.
- *Why does a new grip get its own card after I ticked a set?* The ticked set was done with the old grip. Moving it along would put it in the wrong history. In a past workout I do the opposite: there, changing the grip is a correction.
- *Why is the built-in grip list in code, not in the database?* It is the same for everyone and can grow with an update. Only my own grips are data.

---

## Update 1.3.1: soft pull at the ends

**Changed:** one rule in `src/styles/global.css`. Scrolling past the top or bottom now stretches and springs back.

- **`overscroll-behavior`** says what happens at the end of a scroll area. `none` stops hard. `contain` keeps the phone's own bounce, but the pull can't trigger anything else, like pull-to-refresh.
- *Why not build the effect myself?* iOS already does it, follows the finger exactly, and needs no JavaScript.

---

## Update 1.4.0: Mohanad increase, plates, and weeks from Saturday

**Built:** an option in Settings that plans higher weights for each new workout, and buttons that change the weight by one plate or half a plate.

| File | Job |
|---|---|
| `src/domain/increase.ts` | The rule itself, and everything about plates. Pure functions, no database |
| `src/data/repositories/SessionRepository.ts` | Uses the rule when a workout is built, and saves the plate of a machine (`setPlate`) |
| `src/features/workout/PlateChooser.tsx` | The numbers to pick from |
| `src/features/settings/` | The switch |
| `src/domain/weeks.ts` | The week now starts on Saturday: one number, used by the home dots, calendar, goal, streak and stats |

**The rule:** every workout, one more set gets the higher weight, starting with the last one. With 4 sets of 40 kg:
40 40 40 **42.5** → 40 40 **42.5 42.5** → 40 **42.5 42.5 42.5** → **42.5 42.5 42.5 42.5** → and again from there.

**Concepts**

- **One step, three meanings:** `stepOf` gives the smallest jump: half a plate on a machine, 2 kg for dumbbells, 2.5 kg for a barbell. The rule and the buttons only know that step, so they work for all of them.
- **No extra state:** the app doesn't store "I'm at step 2". It reads the step from the sets of last time, so it can never get out of sync, also when I change a weight myself.
- **When the rule stays quiet:** it returns `null` for anything that doesn't fit, like a warm-up set or three different weights. Then last time is copied, as before. Cardio, body weight and the assisted pull-up never go up.
- **Optional fields need no migration:** `plateKg` and `mohanadIncrease` can be missing. "Missing" already means "not asked yet" and "off", so old data and old backups still work.
- **Old data in a new week:** goal changes are stored with the first day of their week, and that used to be a Monday. `goalForWeek` first looks up which Saturday week that day is in, so nothing has to be rewritten.
- **Correcting a suggestion:** a new plate also changes the suggested weights. `setPlate` only touches open sets that still have the suggested number, so nothing I changed myself is overwritten.

**Questions I might get**

- *Why is the plate saved with the exercise and not with the grip?* The plates belong to the machine. Changing the handle doesn't change them.
- *Why not raise the weight when I log a past workout?* That one already happened. A suggestion would make up numbers.

---

## Update 1.5.0: muscle icons, swiping between tabs, and a nickname

**Built:** 39 icons for workout days, a guess that picks the right one, and a chooser in the day editor. The start page now says MRNY. Swiping left or right goes to the next tab. MRNY asks for a nickname once and uses it in its messages.

| File | Job |
|---|---|
| `src/models/dayIcons.ts` | The list: every icon is a name plus the muscles it shows |
| `src/components/DayIcon.tsx` | Draws the body and lights up those muscles |
| `src/domain/dayIcon.ts` | Guesses the icon from the name, or from the exercises |
| `src/features/templates/DayIconPicker.tsx` | The sheet to choose one |
| `src/features/templates/IconMaker.tsx` | The whole body with a switch next to each muscle, to make my own icon |
| `src/domain/praise.ts` | The personal messages: "Nice workout, Sam!" |
| `src/features/welcome/NicknameSheet.tsx` | The question at the start, also used in Settings |
| `src/app/swipe.ts` | The rules: is this a swipe, and is it enough to change the page? |
| `src/app/useTabSwipe.ts` | Follows the finger and slides the two pages |
| `src/app/tabs.ts` | The order of the tabs |

**Concepts**

- **One drawing, many icons:** there is only one body (front and back), and only its left half. `matrix(-1 0 0 1 48 0)` mirrors it. An icon is just a list of muscles, so a new split is one line of data and no new drawing.
- **`viewBox` as a camera:** the same body is shown close up for the chest, from the waist down for legs, or as a whole. Only the visible window changes.
- **`as const satisfies`:** TypeScript checks the list and still remembers every id. So `DayIconId` is made from the data, and a typo in an id doesn't compile.
- **Automatic until I choose:** `icon` is only stored when I pick one. Until then the guess follows the name, so old days got icons without changing the database.

- **A custom icon is data, not a picture:** it stores the muscles and the side of the body, about 50 bytes. The same component draws it, so it is sharp at every size and fits in a backup.
- **Union types:** `DayIconChoice` is an id from the list *or* my own icon. `typeof icon === 'string'` tells them apart, and TypeScript checks that both are handled.
- **Asked, skipped or never asked:** `nickname` can be a name, empty (skipped) or missing (not asked yet). Only "missing" opens the question.
- **The same message every time:** the line is chosen from the id of the workout, not at random. So it doesn't change when the page is drawn again, and a test can check it.
- **Swipe or scroll?** The first 8 px decide. Only a finger that clearly moves sideways starts a swipe, then `preventDefault` stops the page from scrolling.
- **Around React, on purpose:** for every movement, the position is written straight to the element. React only renders twice: when the neighbour appears and when it becomes the page.
- **`key` keeps a page alive:** the neighbour and the later page have the same key, so React moves the same page over instead of building it again. That's why nothing blinks at the end.
- **Who else needs the finger?** Sheets, text fields and rows that scroll sideways keep it. The outer 20 px belong to the "back" swipe of iOS.

**Questions I might get**

- *Why not emojis?* There is no emoji for a back or for triceps, and they look different on every phone. These icons use the colours of the app.
- *Why not a swipe library?* Motion was already there for the spring. The rest is about 200 lines that I can explain.

---

## Update 1.6.0: a tour for new people

**Built:** a short tour that opens once, after the opening animation. It shows what MRNY does and how to use it. "Skip" is always there, and Settings → How MRNY works opens it again.

| File | Job |
|---|---|
| `src/features/welcome/useTourViewModel.ts` | The texts, and which page I'm on |
| `src/features/welcome/Tour.tsx` | The full-screen window with Skip, the pages, the dots and the button |
| `src/features/welcome/TourPicture.tsx` | The example pictures |
| `isFirstTime` in `src/domain/settings.ts` | The rule: who is new? |

**Concepts**

- **Who is new?** Someone without days, workouts, a nickname or a tour they already saw. So nobody who already uses MRNY gets the tour after an update.
- **Scroll snap:** the pages are a row that scrolls sideways and stops at each page. The browser does the swiping, so there is no touch code here.
- **Pictures made of components:** the tour uses the same day icons, award badges and logo as the app. If one changes, the tour changes too, and no image has to be loaded.
- **The last page depends on where I am:** in the browser it explains how to put MRNY on the phone. In the installed app it explains where the data is.

**Questions I might get**

- *Why does it open again after installing?* On the iPhone, the installed app has its own storage, separate from Safari. It can't know the tour was seen there, so Skip is one tap away.

---

## Update 1.7.0: graphite, a compact list, setup notes at the gym, and a backup reminder

**Built:** the background is now a very dark grey ("Graphite", `#121214`) instead of black. A button next to "Your days" switches between big cards and a short list. The setup note of an exercise ("Seat 4") can be written during a workout. And the start page reminds me to back up.

| File | Job |
|---|---|
| `src/styles/tokens.css` | The new colours. Only this file, `index.html` and `vite.config.ts` changed for the grey |
| `src/features/home/HomeView.tsx` | The switch, the short rows and the reminder card |
| `backupDue` in `src/domain/settings.ts` | The rule: when is a backup reminder needed? |
| `src/features/settings/useBackupExport.ts` | Saving a backup, shared by Settings and the reminder |
| `src/features/workout/SessionEditor.tsx` | "Add setup note" in the ⋯ menu of an exercise |

**Concepts**

- **Design tokens pay off:** every colour comes from `tokens.css`. So the whole app turned grey by changing about ten lines, without touching a single screen.
- **Two kinds of notes:** the note "for today" belongs to one workout. The setup note belongs to the exercise, so it is saved in `exercises` and shows every time.
- **Remembered choices:** the compact list is stored in Settings (`compactDays`), so it is still there after closing the app.
- **When to remind:** at least 3 workouts, and no backup for 14 days. "Later" stores a date 3 days ahead (`backupLaterUntil`), so the card doesn't nag every day.
- **Loading before the tap:** iOS only opens the share sheet right after a tap. So the backup data is loaded when the reminder appears, not when I press the button.

---

## Update 1.8.0: a calmer workout screen

**Built:** finished sets no longer show their numbers twice. The set I'm on has a glowing frame with a light running around it, and the other sets fade back. Tapping the rest timer makes it full screen, and when the rest is over it flashes over the whole screen until I tap.

Then six changes to make training simpler: no "Previous" column, a big check button on the current set, "Add a set" and "Remove last set" in the ⋯ menu, finished exercises folded into one line, the screen following me to the next exercise, and a focus mode with one exercise per page.

| File | Job |
|---|---|
| `src/components/Field.module.css` | The fix for the doubled numbers |
| `src/features/workout/ExerciseCard.module.css` | The frame around the current set, and the fading of the others |
| `src/features/workout/RestScreen.tsx` | The big timer and the "Go!" alarm |
| `useActiveWorkoutViewModel.ts` | When to show the big timer, and what comes next |
| `doneSummary` in `src/domain/sets.ts` | The line of a folded exercise: "4 sets · best 80 kg" |
| `src/features/workout/SessionEditor.tsx` | The toolbar, focus mode and following the current set |

**Concepts**

- **Why the numbers were doubled:** a number is drawn twice, the real input for typing and the rolling digits on top. The input is meant to be see-through. On finished sets, a stronger CSS rule made its text white again. `-webkit-text-fill-color` is a separate property, so no colour rule can undo it by accident.
- **CSS specificity:** when two rules disagree, the more specific selector wins. `.set[data-done] .input` beat `.rolling[data-rolling] input`. That's why the bug only showed on finished sets.
- **The running light:** `@property` lets the browser animate an angle. A `conic-gradient` turned by that angle, masked to a thin frame, looks like light flowing around the set.
- **`:has()`:** "fade every set when another set is the current one" is a single CSS rule, with no extra JavaScript.
- **A portal:** the big timer is drawn straight into `<body>`, so no part of the page can cover it or move it.
- **A safe flash:** it switches colour twice per 1.2 seconds. That's easy to see across the gym, but far below the 3 flashes a second that can be a problem for people with epilepsy. `steps()` switches at once, so the text is always readable. With Reduce Motion it doesn't flash at all.
- **Folded is derived, not stored:** an exercise is folded when all its sets are ticked, unless I opened it again. Only the list of opened ones is state, so nothing can get out of step with the sets.
- **Only while training:** folding and focus mode check `isLive`. When I edit a past workout, every set is ticked, so folding would hide everything.
- **Following the current set:** `nextOpenSet` already moves to the next exercise. The view only reacts when the *exercise* changes, and `scroll-margin` keeps the set clear of the sticky header.
- **Finishing by itself:** when every set is ticked, a 5-second countdown starts and then saves the workout. One accidental tap on the last check can't end a workout, because "Keep training" stops it. The countdown is derived from the sets: unticking one stops it, and ticking it again starts a new one. A test checks all of this.
- **Focus mode is the tour again:** a row that scrolls sideways and snaps at each exercise. After a swipe, the first open set of that exercise becomes the current one, so the frame and the big check follow.

## Update 1.8.1: volume per exercise

Volume stays the simple rule: **kg × reps of every ticked set, added up**. Now each exercise shows its own total too, so I can see where the workout total comes from.

| Where | What |
|---|---|
| `exerciseVolume` in `src/domain/stats.ts` | The total of one exercise. Cardio counts 0, because its second number is minutes, not reps. |
| `sessionStats` | The workout total is now the sum of `exerciseVolume`, so the two always match. |
| History → a workout | The total kg at the right of each exercise name. |
| Summary after a workout | A "Volume per exercise" card, heaviest first. |

- **One rule in the domain:** the summary, History, Progress and awards all use the same function, so the numbers can't disagree.
- **No 0 kg rows:** exercises without kg (dips at body weight, cardio) are left out of the per-exercise list.

---

## Phase 7: portfolio

**Built:** the README, this document and version 1.0.0.

**Tests**

| Kind | Example | Checks |
|---|---|---|
| Domain | `domain/streak.test.ts` | Rules, without a browser or database |
| Repository | `data/repositories/repositories.test.ts` | Saving, PR updates, restore, with an in-memory database |
| ViewModel | `features/workout/useActiveWorkoutViewModel.test.ts` | A whole flow without drawing anything |

**Questions you may get about this project**

- *Why no server?* The gym often has bad reception, and one user doesn't need accounts. The cost: no sync, so backups are manual.
- *Why IndexedDB and not localStorage?* It has tables, indexes and transactions, and stores far more.
- *Why MVVM in React?* Custom hooks fit the ViewModel role, and screens can be tested without drawing them.
- *What would you improve?* Automatic backup or sync, and loading Recharts only when a chart is opened.

## Try it yourself

1. Run `npm run dev`. Change `--accent` in `tokens.css`, look, and undo it.
2. In `sets.ts`, change `<= heaviest` to `< heaviest` in `findPRs`. Run `npm test` and read which test fails and why. Undo it.
3. Add a "200 workouts" award in `awards.ts` and find it in the app. Some tests count the awards, so update them too.
4. Draw the path of one tap from `ExerciseCard` to the database and back, without looking.
