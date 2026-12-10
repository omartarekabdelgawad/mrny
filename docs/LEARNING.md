# Learning MRNY

One section per phase. Read it next to the code.

## Phase 0: setup and deploy

### What was built

An installable, offline web app (a PWA) with one placeholder screen. Every push to `main` tests, builds and publishes it.

### Model, ViewModel, View

| Layer | File | Job |
|---|---|---|
| Model | `src/domain/setupStage.ts` | Pure rule: are we still saving, ready to install, or done? |
| Model | `src/data/appEnvironment.ts` | The only file that asks the browser "installed? online? saved?" |
| ViewModel | `src/features/home/useHomeViewModel.ts` | Holds the state and turns it into display text |
| View | `src/features/home/HomeView.tsx` | Draws what the ViewModel returns |
| View | `src/components/Logo.tsx` | Shared component that shows the logo |

### How the data flows

1. `index.html` loads and shows the logo as a launch screen.
2. `main.tsx` starts React, which replaces that logo with `App`, then `HomeView`.
3. `HomeView` calls `useHomeViewModel()`.
4. The ViewModel asks `appEnvironment` for facts and `getSetupStage()` for the decision.
5. When a fact changes, `setState` runs and React draws the View again.

Data goes down (Model → ViewModel → View). User actions will go up the same path from Phase 1.

### Concepts to learn

- **Component:** a function that returns JSX (HTML-like syntax).
- **`useState`:** a value React remembers. Setting it redraws the component.
- **`useEffect`:** connects to something outside React, such as browser events. The function it returns cleans up.
- **Custom hook:** a function starting with `use` that calls other hooks. Each ViewModel is one.
- **Dependency injection:** `useHomeViewModel(environment)` receives its environment, so a test can pass a fake one. See `useHomeViewModel.test.ts`.
- **TypeScript `interface` and union types:** `SetupStage` can only be `'saving' | 'install' | 'ready'`, so a typo is a compile error.
- **Service worker:** a script the browser runs separately from the page. It stores all files on the first visit and serves them when there is no internet.
- **Manifest:** a JSON file with the app's name, icons and colours. `vite-plugin-pwa` generates it and the service worker from `vite.config.ts`.
- **Design tokens:** `tokens.css` names every colour and size, so a change happens in one place.
- **CSS Modules:** class names in `*.module.css` are private to one component.
- **CI/CD:** `.github/workflows/deploy.yml` runs the tests and build on GitHub's computer. If a test fails, nothing is published.

### Try it yourself

1. Run `npm run dev` and open the address it prints.
2. Change `--accent` in `tokens.css` and watch the screen change. Then undo it.
3. Break a rule in `setupStage.ts`, run `npm test`, and read the failure. Then undo it.

A new version downloads in the background, so after a deploy you may need to close and reopen MRNY once or twice to see it.
