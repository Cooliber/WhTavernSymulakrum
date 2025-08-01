# 🚀 Warhammer Fantasy GM Assistant - Przewodnik Wdrożenia

## ✅ Status Przygotowania
- **Build**: ✅ Pomyślny (533.37 kB główny bundle)
- **Funkcje Netlify**: ✅ Gotowe (`warhammer-agi.ts`)
- **Schema Supabase**: ✅ Przygotowana
- **Konfiguracja**: ✅ Kompletna

## 📋 Wymagania Wstępne

### 1. Konta i Usługi
- [x] Konto Netlify (https://netlify.com)
- [x] Konto Supabase (https://supabase.com)
- [x] Klucz API OpenRouter (https://openrouter.ai)
- [x] Repozytorium Git (GitHub/GitLab)

### 2. Lokalne Narzędzia
- [x] Node.js 18+ 
- [x] npm/yarn
- [x] Git

## 🗄️ Konfiguracja Supabase

### Krok 1: Stwórz Projekt Supabase
1. Przejdź do https://supabase.com/dashboard
2. Kliknij "New Project"
3. Wybierz organizację i nazwij projekt: `warhammer-gm-assistant`
4. Wybierz region (najlepiej EU dla polskich użytkowników)
5. Ustaw hasło bazy danych (zapisz je!)

### Krok 2: Wykonaj Migrację Bazy Danych
1. W dashboard Supabase przejdź do "SQL Editor"
2. Skopiuj zawartość pliku `supabase/migrations/20250731_warhammer_agi_schema.sql`
3. Wklej do edytora SQL i wykonaj
4. Sprawdź czy tabele zostały utworzone w sekcji "Table Editor"

### Krok 3: Skonfiguruj RLS (Row Level Security)
Migracja automatycznie konfiguruje RLS, ale sprawdź:
- `adventures` - użytkownicy widzą tylko swoje przygody
- `tavern_npcs` - publiczne NPC dla wszystkich, prywatne tylko dla właściciela
- `agi_sessions` - każdy użytkownik ma dostęp tylko do swoich sesji

### Krok 4: Pobierz Klucze API
W Settings → API:
- **URL**: `https://your-project.supabase.co`
- **anon/public key**: `eyJ...` (dla frontend)
- **service_role key**: `eyJ...` (dla funkcji Netlify - TRZYMAJ W TAJEMNICY!)

## 🤖 Konfiguracja OpenRouter

### Krok 1: Uzyskaj Klucz API
1. Przejdź do https://openrouter.ai
2. Zaloguj się / zarejestruj
3. Przejdź do "Keys" w dashboard
4. Stwórz nowy klucz API
5. Zapisz klucz (format: `sk-or-...`)

### Krok 2: Dodaj Kredyty
1. W dashboard OpenRouter przejdź do "Credits"
2. Dodaj kredyty (minimum $5 dla testów)
3. Sprawdź dostępne modele (Claude, GPT, Llama)

## 🌐 Wdrożenie na Netlify

### Opcja A: Wdrożenie przez Git (Zalecane)

#### Krok 1: Przygotuj Repozytorium
```bash
# Jeśli nie masz jeszcze repo
git init
git add .
git commit -m "Initial commit - Warhammer AGI System"
git branch -M main
git remote add origin https://github.com/your-username/warhammer-gm-assistant.git
git push -u origin main
```

#### Krok 2: Połącz z Netlify
1. Przejdź do https://app.netlify.com
2. Kliknij "Add new site" → "Import an existing project"
3. Wybierz GitHub/GitLab i autoryzuj
4. Wybierz repozytorium `warhammer-gm-assistant`
5. Konfiguracja build:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Functions directory**: `netlify/functions`

#### Krok 3: Skonfiguruj Zmienne Środowiskowe
W Netlify Dashboard → Site settings → Environment variables:

**Frontend (VITE_):**
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_OPENROUTER_API_KEY=sk-or-v1-...
VITE_OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
VITE_OPENROUTER_APP_NAME=Warhammer-GM-Assistant
VITE_OPENROUTER_APP_URL=https://your-site-name.netlify.app
```

**Backend (Functions):**
```
OPENROUTER_API_KEY=sk-or-v1-...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Krok 4: Deploy
1. Kliknij "Deploy site"
2. Poczekaj na build (2-5 minut)
3. Sprawdź logi w przypadku błędów

### Opcja B: Wdrożenie Manualne

#### Krok 1: Build Lokalny
```bash
npm run build
```

#### Krok 2: Deploy przez Drag & Drop
1. Przejdź do https://app.netlify.com
2. Przeciągnij folder `dist` na stronę Netlify
3. Skonfiguruj zmienne środowiskowe jak wyżej
4. Prześlij funkcje Netlify osobno

## 🧪 Testowanie Wdrożenia

### Krok 1: Podstawowe Testy
1. Otwórz URL aplikacji
2. Sprawdź czy strona się ładuje
3. Otwórz Developer Tools → Console (sprawdź błędy)

### Krok 2: Test Funkcji AGI
1. Przejdź do Planera Przygód
2. Wybierz agenta AI (np. "Architekt Przygód")
3. Wpisz prompt: "Stwórz krótką przygodę w karczmie"
4. Sprawdź czy generuje odpowiedź

### Krok 3: Test Systemu Karczmy
1. Przejdź do sekcji Karczma
2. Kliknij "Generuj NPC"
3. Sprawdź czy tworzy postać z polskimi nazwami

### Krok 4: Test Bazy Danych
1. Stwórz przygodę w Planerze
2. Sprawdź czy zapisuje się w Supabase (Table Editor)
3. Odśwież stronę - sprawdź czy dane się ładują

## 🔧 Rozwiązywanie Problemów

### Build Errors
```bash
# Sprawdź zależności
npm install

# Sprawdź TypeScript
npm run type-check

# Sprawdź linting
npm run lint
```

### Błędy Funkcji Netlify
1. Sprawdź logi w Netlify Dashboard → Functions
2. Upewnij się że zmienne środowiskowe są ustawione
3. Sprawdź czy klucze API są poprawne

### Błędy Supabase
1. Sprawdź czy RLS jest włączone
2. Sprawdź czy użytkownik jest zalogowany
3. Sprawdź polityki bezpieczeństwa w SQL Editor

### Błędy OpenRouter
1. Sprawdź saldo konta
2. Sprawdź czy klucz API jest aktywny
3. Sprawdź rate limiting (15 req/min)

## 📊 Monitorowanie

### Metryki do Śledzenia
- **Performance**: Czas ładowania < 3s
- **AI Response Time**: < 10s dla standardowych promptów
- **Error Rate**: < 1% dla funkcji AGI
- **User Engagement**: Liczba wygenerowanych NPC/przygód

### Narzędzia
- Netlify Analytics (wbudowane)
- Supabase Dashboard (zapytania, użytkownicy)
- OpenRouter Dashboard (użycie API, koszty)

## 🚀 Przykładowy URL

Po wdrożeniu aplikacja będzie dostępna pod adresem:
`https://warhammer-gm-assistant.netlify.app`

## 📞 Wsparcie

W przypadku problemów:
1. Sprawdź logi w Netlify Dashboard
2. Sprawdź dokumentację w folderze `.augment/rules/`
3. Sprawdź GitHub Issues w repozytorium

---

**🎲 Niech Sigmar błogosławi Twoje przygody! ⚔️**
