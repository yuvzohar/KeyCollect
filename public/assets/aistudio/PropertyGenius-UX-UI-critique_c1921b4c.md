# PropertyGenius UX/UI critique — change brief for AI Studio

Source: design critique of `yuvzohar/propertygenius-aistudio` (commit 36765e7b), 20 Nov 2026.
Stack: React 19, Vite 6, Tailwind CSS 4, motion, lucide-react, Capacitor 8 (Android), Firebase (Auth, Firestore, Remote Config, Analytics, Crashlytics, FCM).

**Summary:** The app has real depth, but a new user meets a screen with no value proposition, a hard password wall and ads before they see any benefit. Most of the drop-off is probably decided in the first two minutes, not by missing features.

**How to use this file:** Work through the tasks in order. Make one task per change set, keep existing features working, and do not remove analytics. Severity: Critical, Moderate, Minor.

> Limits: this review is from source code only. Colour ratios are computed from hex values, not rendered screens. Touch-target sizes were not measured. Remote Config values live in the Firebase console and may differ from the defaults in code.

---

## Priority order (do these first)

1. **Show value before asking for commitment** (Tasks 1.1–1.3). Measure: share of first visitors who reach the dashboard.
2. **One property and one reminder within 3 minutes of sign-up** (Tasks 2.1–2.3). Measure: share of new users with at least 1 property in session one.
3. **No ads and no fake signals in the first week** (Tasks 3.1, 2.4). Measure: day-1 and day-7 return rate against a control group.

Quick wins (each under a day):

- Fix the splash title colour in the light theme and the "or" separator colour.
- Replace "Welcome back" with a neutral line when there is no session.
- Raise text contrast on the orange and teal tiles to 4.5:1.
- Remove the email address from the password-reset analytics event.
- Hide languages that are not fully translated.

---

## 1. First impression and sign-up

Files: `src/components/AuthScreen.tsx`, `src/components/SplashScreen.tsx`, `src/lib/remoteConfig.ts`, `src/lib/firebase.ts`

| # | Finding | Severity | Fix |
|---|---------|----------|-----|
| 1.1 | Sign-up shows only the logo and "Welcome back" or "Create account". No headline, benefit line or screenshot. | Critical | Add one benefit line above the form (for example, "Rent, bills and repairs for every property, in one place") and 2–3 proof points. |
| 1.2 | Splash and sign-up show "Welcome back" to people who never used the app. | Moderate | Use a neutral tagline on the splash. Show "Welcome back" only when a session exists. |
| 1.3 | Sign-up needs 12+ characters, upper and lower case, a digit, a symbol and no sequences (`minLength = pass.length >= 12`, `noSequential`). Rules are hard-coded English. | Critical | Reduce to 8 characters with a strength meter, or offer a passwordless email link. Show the rules as a live checklist and move the strings into `translations.ts`. |
| 1.4 | Remote Config keys `welcome_hero_headline` and `primary_cta_text` exist in `DEFAULT_EXPERIMENT_CONFIG` but no screen reads them, so the A/B setup tests nothing. | Moderate | Wire both into the auth screen, then test a benefit-led headline against a feature-led one. |
| 1.5 | "Continue as Guest" is low emphasis, and `android_hide_guest` can remove it on Android (`useAndroidHideGuest`). | Critical | Keep a visible guest or demo path on every platform. Let people see the dashboard with sample data before sign-up. |
| 1.6 | Social buttons come first, then the email form. Apple sign-in is shown on every platform. | Minor | Show Google first on Android and Apple first on iOS and Safari. Hide the other one. |
| 1.7 | Password field uses a lightning-bolt (`Zap`) icon. The "or" separator has a light-theme colour bug (`isLight ? 'bg-[#f4f7f4]…'`). Mode-toggle text is 11px. | Minor | Use a lock icon, fix the separator colour, make the toggle a full-width text button at 14px. |
| 1.8 | `logAnalyticsEvent('password_reset_requested', { email: resetEmail })` sends the email address to analytics. | Moderate | Remove the email. Log only that a reset was requested. |
| 1.9 | Splash title is always `text-white`, so it is nearly invisible on the light theme (1.07:1). "Loading application..." is English only. | Minor | Use the theme text colour and a translated string. |

Acceptance: a new visitor sees what the app does, can reach sample data without an account on web and Android, and can create an account with an 8-character password.

---

## 2. First-run experience and dashboard

Files: `src/components/OnboardingTour.tsx`, `src/components/ExpenseScreens.tsx` (Dashboard near line 2002), `src/components/LegacyHelpers.tsx`

| # | Finding | Severity | Fix |
|---|---------|----------|-----|
| 2.1 | The tour has 12 steps and a static `demoProperty` with due dates in July–September 2026 (now overdue) and a Tel Aviv address and contacts. | Critical | Cut the tour to 3 steps. Generate demo dates relative to today and match the demo's locale to the user's. |
| 2.2 | A new user lands on a dashboard with zeros and no single next action. | Critical | Replace the empty state with one card: "Add your first property (about 60 seconds)", with address autocomplete and optional fields skipped. |
| 2.3 | The "upcoming" list shows only incomplete property tasks. Rent due dates, bills and lease ends are missing. | Moderate | Merge tasks, rent, bills and lease dates into one "Next 14 days" list with a clear overdue state. |
| 2.4 | The stats badge shows "+12%" whenever the user has at least one property (`properties.length > 0 ? "+12%" : "0%"`, around lines 2097 and 2257). | Critical | Remove it or compute it from real data. |
| 2.5 | The Tools tile has a hard-coded "NEW" badge that never expires. | Minor | Drive badges from a release date and clear them after the first tap. |
| 2.6 | Dashboard tiles use four saturated colours (#ea9915 Stats, #32c8a7 Contacts, #9b59b6 Design, #ba1a1a Tools). Red is used for the Tools tile, which is not an error. | Moderate | Use one accent colour plus neutral tiles. Keep red for overdue and errors only. |
| 2.7 | The mobile hero is `h-80` (320px), which pushes content below the first screen. | Moderate | Cap it at about 160px or make it collapsible. |
| 2.8 | The upgrade prompt is English or Hebrew only (`language === 'he' ? 'שדרג' : 'UPGRADE'`). | Minor | Move it into translations. Show it after a first success, not on first load. |

Acceptance: a new user can reach "1 property and 1 reminder" within 3 minutes of sign-up, and no number on the dashboard is hard-coded.

---

## 3. Ads, navigation and language consistency

Files: `src/components/AdNative.tsx`, `src/components/AdInterstitial.tsx`, `src/components/GuestAdCard.tsx`, `src/services/adService.ts`, `src/App.tsx` (`isAdVisible` near line 698; interstitials near lines 2622 and 2694), `src/components/PropertyViews.tsx`, `src/components/LegacyHelpers.tsx`, `src/lib/translations.ts`, `src/lib/LanguageContext.tsx`

| # | Finding | Severity | Fix |
|---|---------|----------|-----|
| 3.1 | Ads appear for every non-premium user from session one: property views (7 placements), stats (2), contacts, design tips, blogs. An interstitial fires after saving a milestone or a tenant. | Critical | Show no ads until the user has 2 properties or 7 days of use. Never show an interstitial after a save. |
| 3.2 | `AdNative` runs `setInterval` every second for the premium check and again for the config check, per ad unit. | Moderate | Read premium status once from context and subscribe to changes instead of polling. |
| 3.3 | Ad cards use a dark green card with a bright border that looks like app content. | Moderate | Label every ad "Ad" and separate it from content with spacing. |
| 3.4 | Bottom navigation has Home, Properties, Stats, Contacts, Tools. Design is missing on mobile. Labels exist only in English or Hebrew. | Moderate | Limit to 4–5 tabs with translated labels. Move rarely used items into a "More" tab. |
| 3.5 | Six languages are offered (en, ru, fr, zh, he, ar) but many strings are hard-coded English or use `language === 'he'` ternaries (about 1,900 occurrences). | Critical | Hide languages that are not complete. Then move strings into `translations.ts` screen by screen: auth, dashboard, navigation first. |
| 3.6 | `dir` follows the language at the root, but the code uses 318 physical classes (`ml-`, `mr-`, `pl-`, `pr-`) and no logical ones (`ms-`, `me-`). | Moderate | Use logical Tailwind classes (`ms-`, `me-`, `text-start`) and flip directional icons under `dir="rtl"`. |

Rule: until a language is complete, do not offer it.

---

## 4. Accessibility

Contrast ratios computed from hex values (WCAG AA needs 4.5:1 for normal text):

| Element | Colours | Ratio | Result |
|---------|---------|-------|--------|
| Splash title, light theme | white on #f6f8f5 | 1.07:1 | Fail |
| White text on Contacts tile | white on #32c8a7 | 2.11:1 | Fail |
| White text on Stats tile | white on #ea9915 | 2.32:1 | Fail |
| Splash subtitle, light theme | #869486 on #f6f8f5 | 2.98:1 | Fail |
| Brand green text on light background | #2ecc71 on #f6f8f5 | 1.97:1 | Fail for text; fine as a decorative accent |
| White text on Design tile | white on #9b59b6 | 4.67:1 | Pass |
| Splash subtitle, dark theme | #869486 on #0e150f | 5.82:1 | Pass |
| White text on Tools tile | white on #ba1a1a | 6.46:1 | Pass |

- **Text size:** about 940 uses of tiny text classes (9–11px). Set a 12px floor, and 14px for anything a user must tap.
- **Touch targets:** not measured. Make the mode toggle, close buttons and bottom navigation at least 44px (iOS) or 48dp (Android).
- **Colour alone:** overdue and error states rely on red. Add an icon and the word "Overdue".
- **Fix centrally:** define 4–5 colour tokens in the Tailwind theme and check each against 4.5:1, instead of fixing hard-coded hex values one by one.

---

## 5. Keep these (what works well)

- Real product depth: properties, tenants, bills, contacts, stats, design tips, 3D floor plan, Gemini assistance.
- Remote Config plumbing for headline, CTA and demo-property flags already exists. It needs wiring, not new infrastructure.
- Google, Apple and guest sign-in are built. They need ordering and visibility.
- Light and dark themes across the main screens.
- A demo property in the tour. The idea is right; it needs fresh dates and local details.
- Consistent logo and green accent.
- Firebase Analytics and Crashlytics are in place.

---

## 6. Measure before and after

Before redesigning, confirm Firebase records these events: sign-up completed, first property added, first reminder set, day-1 return, day-7 return. A retention figure near zero may be a tracking gap rather than a product problem.

Suggested A/B tests using existing Remote Config keys:

1. `welcome_hero_headline`: benefit-led vs feature-led.
2. `primary_cta_text`: "Get Started Free" vs a task-led label.
3. `show_onboarding_demo_property`: on vs off.
4. A new flag for the ad-free first week: on vs off.
