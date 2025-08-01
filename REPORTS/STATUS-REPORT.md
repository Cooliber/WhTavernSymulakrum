# Raport Statusu Projektu — Warhammer Fantasy GM Assistant
Data: 2025-07-31

## Podsumowanie
Projekt dostarcza rozbudowaną aplikację Vue 3 (TypeScript) dla Mistrzów Gry WFRP z modułami: generowanie BN, system emocji, autonomiczna oś czasu, zarządzanie NPC, panele spójności/systemu oraz integracje (Supabase, OpenRouter, Netlify Functions). Repozytorium zawiera szeroką dokumentację (README, ROADMAP, IMPLEMENTATION-STATUS, DEPLOYMENT-*), jednak realny stan uruchomienia lokalnego wykazał:
- Lint: liczne błędy parsera (SFC .vue, TS typy), co wskazuje na niedopasowaną konfigurację ESLint/TypeScript do aktualnego stosu.
- Build: niepowodzenie na etapie type-check (vue-tsc) z wieloma błędami typów i brakami plików/importów.
- Testy: brak plików testowych (Vitest).
- Dev Server: uruchamia się poprawnie (Vite na http://localhost:3001), co potwierdza minimalną spójność środowiska dev mimo błędów typów/lintu.

Wniosek: funkcjonalność UI i środowisko deweloperskie są dostępne, ale projekt nie przechodzi walidacji typów/ESLint oraz zawiera niespójności typów, brakujące moduły oraz nieaktualne odniesienia (m.in. Convex) względem dokumentacji migracyjnej do PocketBase/Supabase.

## Zrealizowane
- Instalacja zależności: zakończona sukcesem (npm ci).
- Uruchomienie serwera dev: sukces, Vite gotowy na porcie 3001.
- Dokumentacja wdrożeniowa i statusowa:
  - README.md: pełen opis architektury, komend i funkcji.
  - ROADMAP.md: szczegółowy plan rozwoju (fazy/tygodnie).
  - IMPLEMENTATION-STATUS.md: rozbudowana lista ukończonych elementów frontendowych, typów, konfiguracji i narzędzi, stan „deployment ready”.
  - DEPLOYMENT.md/DEPLOYMENT-GUIDE.md/DEPLOYMENT-SUMMARY.md: procedury i podsumowanie wdrożenia (Netlify).
  - CONVEX-TO-POCKETBASE-MIGRATION.md, POCKETBASE-SETUP.md, POCKETHOST-SETUP-GUIDE.md: migracja i konfiguracja backendu (PocketBase/PocketHost) oraz zmienna rola Supabase.
  - SIGMAR-ENHANCEMENT-SUMMARY.md, FINAL-IMPLEMENTATION-SUMMARY.md, AUTHENTICATION-REPAIR-SUMMARY.md: raporty wzmacniające warstwę UI/PL i wdrożenie.
- Skrypty i konfiguracje:
  - package.json zawiera spójny zestaw skryptów (dev/build/test/lint/type-check/verify-coherence).
  - Netlify Functions obecne (ai-api.mts, npc-api.mts).

## W toku
- Stabilizacja typów i importów:
  - Błędy vue-tsc w komponentach .vue (props, typy union, brakujące komponenty/modalne, niezgodne enumy).
  - Brakujące pliki: np. komponenty użyte w importach (NPCDetailModal.vue, TestResultDetailModal.vue), brak ikon SVG w ścieżkach aliasów, brak typów/eksportów.
  - Nieaktualne odwołania do Convex w typach (np. convex/_generated/dataModel) i komendach w dokumentach (częściowa rozbieżność z migracją do PocketBase/Supabase).
- Konsolidacja warstwy środowiskowej:
  - Część kodu używa import.meta.env (Vite), Netlify Functions używają Netlify.env (serwerless runtime) — wymagane ujednolicenie źródeł konfiguracji i nazewnictwa zmiennych (np. VITE_* dla frontendu, sekrety bez VITE_ po stronie funkcji).
- Testy:
  - Brak plików testowych powoduje exit code 1 w Vitest; należy dodać minimalny smoke test lub dostosować skrypt testów.

## Ryzyka
- Ryzyko niespójności architektonicznej między dokumentacją (PocketBase-first) a kodem (Supabase-first w aktualnych plikach src/lib/supabase.ts; Netlify Functions bazują na Supabase i OpenRouter). W dokumentacji istnieją różne warianty backendu (PocketBase, Supabase) — wymagana decyzja architektoniczna i refaktor.
- Silne uzależnienie typów i propsów w komponentach od ścisłych unii string literal (np. 'sm' | 'md' | 'lg') — rozjazd z użyciem wartości 'xs' generuje kaskady błędów.
- Brak testów jednostkowych/integracyjnych przy rozbudowanej logice — trudność w regresji i automatycznej weryfikacji spójności systemowej.
- Importy aliasów i zasobów (np. '@/assets/icons/...svg') wskazują na brakujące pliki lub inną strukturę katalogów.

## Następne kroki (1–2 sprinty)
Sprint 1 — Stabilizacja builda i typów
1) Naprawa krytycznych błędów type-check i braków plików:
   - Ujednolić rozmiary komponentów UI: zastąpić 'xs' dozwolonymi wartościami lub rozszerzyć typy size w komponentach UI.
   - Dodać brakujące pliki/komponenty (NPCDetailModal.vue, TestResultDetailModal.vue) albo usunąć/warunkowo renderować importy do czasu implementacji.
   - Zweryfikować ikony SVG w src/assets/icons i poprawić ścieżki aliasów (SigmarIcon.vue).
   - Naprawić nieistniejące eksporty i typy (np. useSupabase hook vs. faktyczny plik src/composables/useSupabase.ts i jego eksporty; uzupełnić brakujące typy NPCMood, TavernMessage, WFRPPersonality lub zaktualizować odwołania).
   - Ujednolicić mapy enumów/union types z użyciem wartości rzeczywiście wspieranych przez komponenty i serwisy (np. event_type, mood itp.).
2) Konfiguracja środowiska i zmiennych:
   - Frontend: korzysta z import.meta.env.VITE_*
   - Netlify Functions: należy używać Netlify.env.get('SECRET_NAME') dla kluczy serwerowych (bez prefiksu VITE_) oraz przekonfigurować nazwy zmiennych w panelu Netlify.
   - Zredukować odwołania do import.meta.env.env (błędy TS: ImportMeta.env nie istnieje jako pole w TS typowo, używać import.meta.env.VITE_*).
3) ESLint/Parser:
   - Dodać/zweryfikować parser Vue (eslint-plugin-vue, @typescript-eslint/parser, parserOptions dla .vue) aby wyeliminować „Unexpected token <” oraz błędy parsera TS.

Sprint 2 — Testy i spójność architektury
1) Dodać minimalny zestaw testów (Vitest) dla krytycznych composables/serwisów (np. openrouter client, wybrane utils).
2) Uspójnić backend:
   - Podjąć decyzję: Supabase czy PocketBase w bieżącym kodzie produkcyjnym.
   - Jeśli PocketBase: zrefaktorować supabase.ts oraz Netlify Functions do wariantu PocketBase lub pozostawić Supabase konsekwentnie i zaktualizować dokumentację.
3) Dodać skrypt migracyjny/health-check, który weryfikuje obecność zasobów (ikony, komponenty modalne) oraz spójność aliasów i eksportów.

## Wyniki weryfikacji lokalnej
- npm ci: SUKCES
- npm run lint: NIEPOWODZENIE (90 błędów parsera/TS)
  - Przykłady:
    - Unexpected token < dla plików .vue (ESLint nieparsuje SFC – brak poprawnej konfiguracji parsera)
    - Unexpected token interface / reserved 'interface' — parser TS niewłaściwie skonfigurowany dla plików .ts/.vue
    - Importy/typy nieistniejące (np. convex/_generated/dataModel, useSupabase export)
- npm run build: NIEPOWODZENIE (vue-tsc)
  - Przykładowe błędy:
    - Brak eksportów z @heroicons/vue/24/outline (DatabaseIcon, ArrowClockwiseIcon)
    - Wiele niezgodności union types ('xs' nie pasuje do '"sm" | "md" | "lg"')
    - Brak komponentów plików: NPCDetailModal.vue, TestResultDetailModal.vue
    - import.meta.env.env — błędy TS (używać import.meta.env.VITE_*)
    - Złe powiązania typów w formularzach (onSubmit event vs. funkcje domenowe)
- npm test: BRAK PLIKÓW TESTOWYCH (Vitest DEV: No test files found, exit 1)
- npm run dev: SUKCES (Vite v5.4.19, http://localhost:3001)

## Rekomendacje
- Krótki plan naprawczy:
  1) Napraw parser ESLint dla Vue + TS: skonfigurować eslint-plugin-vue i parser .vue w eslint.config.js lub dodać odpowiednie ustawienia.
  2) Zastąpić 'xs' w propsach size lub rozszerzyć typy komponentów UI.
  3) Dodać brakujące pliki ikon/komponentów i/lub tymczasowo usunąć importy.
  4) Zaktualizować odwołania do import.meta.env.* (tylko VITE_* po stronie klienta) i Netlify.env w funkcjach.
  5) Uporządkować warstwę backendową według jednej ścieżki (Supabase lub PocketBase) i dostosować dokumentację.
  6) Dodać minimalne testy smoke (np. 1–3 testy Vitest) dla przejścia CI.

- Ulepszenia średnioterminowe:
  - Wprowadzić typy „źródłowe” w /src/types i bazować na nich w całej aplikacji, ograniczając powielanie unii string literal.
  - Dodać skrypt weryfikacji zasobów (sprawdzanie istnienia ikon/komponentów) uruchamiany w verify-coherence.
  - Przygotować adapter środowiskowy dla Netlify Functions umożliwiający lokalne testy z dotenv i kompatybilny import kluczy.

## Załączniki i źródła
- Dokumenty:
  - README.md, ROADMAP.md, IMPLEMENTATION-STATUS.md, FINAL-IMPLEMENTATION-SUMMARY.md, DEPLOYMENT.md, DEPLOYMENT-GUIDE.md, DEPLOYMENT-SUMMARY.md, CONVEX-TO-POCKETBASE-MIGRATION.md, POCKETBASE-SETUP.md, POCKETHOST-SETUP-GUIDE.md, SIGMAR-ENHANCEMENT-SUMMARY.md, AUTHENTICATION-REPAIR-SUMMARY.md
- Pliki krytyczne:
  - package.json — skrypty i zależności
  - netlify/functions/ai-api.mts, netlify/functions/npc-api.mts — integracje serwerless (OpenRouter, Supabase)
  - src/lib/openrouter.ts — klient OpenRouter (frontend)
  - src/lib/supabase.ts — klient Supabase i definicje typów
  - src/components/deployment/SystemCoherence/UIReliability* — panele monitoringu

Status końcowy: środowisko deweloperskie działa, dokumentacja jest kompletna, lecz należy przeprowadzić sprint stabilizacyjny typów i konfiguracji narzędzi (ESLint/TS) oraz ujednolicić backend i zasoby, aby build wrócił do stanu „zielonego”.