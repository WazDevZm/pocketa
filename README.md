# **pocketa**

A modern, minimal React Native app built with **Expo SDK 54** and **TypeScript**. Premium UI with a soft neon-green accent, Inter typography, and smooth animations throughout.

---

## Current State

### Screens

| Screen | Route | Description |
|--------|-------|-------------|
| Splash | `/` (`index.tsx`) | Animated wordmark entrance, pulsing background blobs, sequential dot loader, auto-navigates to Login after 2.8 s |
| Login | `/login` | Email input with validation, Continue with Email button, Google + Apple social sign-in, link to Sign Up |
| Sign Up | `/signup` | Back navigation, first/last name, email, date of birth (auto-formatted MM/DD/YYYY), animated terms checkbox, form validation, Google + Apple social sign-in |

### Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `Button` | `components/Button.tsx` | 6 variants: `primary`, `secondary`, `outline`, `ghost`, `google`, `apple`. Spring press-down animation on every press. |
| `InputField` | `components/InputField.tsx` | Animated border color + width on focus. Supports label, error state, left/right elements. |
| `AuthCard` | `components/AuthCard.tsx` | White rounded card with platform-appropriate shadow (iOS shadow / Android elevation). |
| `Divider` | `components/Divider.tsx` | Horizontal rule with centred label (e.g. "OR"). |

### Design System

| Token | Value | Usage |
|-------|-------|-------|
| `primary` | `#A8FF60` | Buttons, checkbox fill, accent dots |
| `background` | `#F7F8FA` | Screen backgrounds |
| `cardBackground` | `#FFFFFF` | Auth cards |
| `textPrimary` | `#0D0D0D` | Headings, body |
| `textSecondary` | `#6B7280` | Subtitles, labels |
| `textMuted` | `#9CA3AF` | Placeholders, hints |
| `border` | `#E5E7EB` | Input borders (unfocused) |
| `borderFocus` | `#A8FF60` | Input borders (focused) |
| `error` | `#EF4444` | Validation messages |

**Typography:** Inter (400 Regular, 500 Medium, 600 SemiBold, 700 Bold) loaded via `@expo-google-fonts/inter`.

**Spacing:** 8 pt grid — `xs=4`, `sm=8`, `md=16`, `lg=24`, `xl=32`, `xxl=40`, `xxxl=48`.

**Border radius:** `sm=8`, `md=12`, `lg=16`, `xl=20`, `xxl=24`.

### Logo

The logo is a pure **wordmark** — the word **`pocketa`** rendered in Inter 300 (light weight) with wide letter-spacing. No icon box or graphic mark. A small green dot sits beneath the wordmark on the splash screen as a minimal accent.

### Animations

- **Splash:** logo fades in + spring-scales from 0.82 → 1; tagline fades in after; three dots pulse sequentially in a loop.
- **Auth screens:** entire card + content fades in and slides up from 30 px on mount.
- **Buttons:** spring scale-down to 0.96 on press-in, spring back on press-out.
- **Inputs:** border color and width animate on focus/blur (200 ms timing).
- **Checkbox:** scale bounce (0.85 → 1) on toggle.

### Auth Flow

```
Splash (2.8 s)
    └─> Login
            ├─ Continue with Email  ──> Sign Up ──> (back to Login)
            ├─ Continue with Google ──> (placeholder)
            └─ Continue with Apple  ──> (placeholder)
```

Social auth buttons are wired up as placeholders — ready to connect to `expo-auth-session` or a backend SDK.

---

## Project Structure

```
pocketa/
├── app/
│   ├── _layout.tsx        # Root layout: font loading, splash hide, Stack navigator
│   ├── index.tsx          # Splash screen
│   ├── login.tsx          # Login / Auth screen 1
│   └── signup.tsx         # Sign Up / Auth screen 2
├── components/
│   ├── AuthCard.tsx       # White card wrapper with shadow
│   ├── Button.tsx         # Animated multi-variant button
│   ├── Divider.tsx        # "OR" divider line
│   ├── InputField.tsx     # Animated focus input with label + error
│   └── index.ts           # Barrel export
├── constants/
│   ├── Colors.ts          # Full design token palette
│   ├── Spacing.ts         # 8 pt grid, radius scale, font sizes
│   └── index.ts           # Barrel export
├── assets/
│   ├── icon.png
│   ├── splash-icon.png
│   ├── adaptive-icon.png
│   └── favicon.png
├── app.json               # Expo config (scheme, plugins, splash)
├── package.json           # Dependencies (main: expo-router/entry)
├── tsconfig.json          # TypeScript config (strict mode)
└── .gitignore             # Comprehensive ignore rules
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+ or yarn
- Expo Go app on your device **or** an iOS Simulator / Android Emulator

### Install

```bash
cd pocketa
npm install
```

### Run

```bash
# Start the Expo dev server (scan QR with Expo Go)
npm start

# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Web (experimental)
npm run web
```

---

## Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `expo` | ~54.0 | Core Expo SDK |
| `expo-router` | ~6.0 | File-based navigation |
| `expo-splash-screen` | ~31.0 | Native splash screen control |
| `expo-font` | ~14.0 | Custom font loading |
| `@expo-google-fonts/inter` | ^0.4 | Inter font family |
| `react-native-reanimated` | ~4.1 | Animation engine |
| `react-native-safe-area-context` | ~5.6 | Safe area insets |
| `react-native-screens` | ~4.16 | Native screen primitives |

---

## What's Next / Roadmap

- [ ] Connect Google sign-in via `expo-auth-session`
- [ ] Connect Apple sign-in via `expo-apple-authentication`
- [ ] Add password field to email login flow
- [ ] Implement OTP / magic-link email verification
- [ ] Add a home / dashboard screen after auth
- [ ] Integrate a state management solution (Zustand / Jotai)
- [ ] Add haptic feedback on button press (`expo-haptics`)
- [ ] Dark mode support
- [ ] E2E tests with Maestro or Detox
