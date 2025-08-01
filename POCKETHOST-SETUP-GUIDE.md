# PocketHost Setup Guide - Warhammer GM Assistant

## Szybka konfiguracja PocketHost

### Krok 1: Utwórz konto PocketHost
1. Idź na [PocketHost.io](https://pockethost.io/)
2. Kliknij "Sign Up" i utwórz konto
3. Potwierdź swój email

### Krok 2: Utwórz nową instancję
1. Po zalogowaniu kliknij "Create Instance"
2. Nazwa instancji: `warhammer-gm-assistant`
3. Wybierz plan (Free tier wystarczy na początek)
4. Kliknij "Create"

### Krok 3: Importuj schemat bazy danych
1. W panelu instancji kliknij "Admin"
2. Zaloguj się do panelu administracyjnego PocketBase
3. Idź do "Settings" → "Import collections"
4. Wgraj plik `pocketbase-schema.json` z tego projektu
5. Kliknij "Import"

### Krok 4: Skonfiguruj ustawienia
1. W "Settings" → "Application" ustaw:
   - App name: "Asystent Mistrza Gry Warhammer"
   - App URL: "https://warhammer-gm-assistant.netlify.app"

2. W "Settings" → "Auth" skonfiguruj:
   - Email auth: Włączone
   - Require email verification: Opcjonalne (zalecane dla produkcji)
   - Min password length: 6

### Krok 5: Skonfiguruj CORS
1. W "Settings" → "Application" dodaj do "Allowed origins":
   ```
   https://warhammer-gm-assistant.netlify.app
   https://localhost:5173
   http://localhost:5173
   ```

### Krok 6: Utwórz pierwszego użytkownika (opcjonalne)
1. Idź do "Collections" → "users"
2. Kliknij "New record"
3. Wypełnij dane testowego użytkownika

### Krok 7: Sprawdź URL instancji
Twój URL PocketBase powinien być:
```
https://warhammer-gm-assistant.pockethost.io
```

Ten URL jest już skonfigurowany w zmiennych środowiskowych Netlify.

## Testowanie połączenia

Po skonfigurowaniu instancji:
1. Wdróż aplikację na Netlify (automatyczne po push do repo)
2. Otwórz https://warhammer-gm-assistant.netlify.app
3. Spróbuj się zarejestrować/zalogować
4. Sprawdź czy dane są zapisywane w PocketBase

## Rozwiązywanie problemów

### Problem: CORS errors
- Sprawdź czy URL aplikacji jest dodany do "Allowed origins"
- Upewnij się że używasz HTTPS w produkcji

### Problem: Authentication errors
- Sprawdź czy kolekcja "users" została poprawnie zaimportowana
- Sprawdź ustawienia auth w PocketBase

### Problem: Connection refused
- Sprawdź czy instancja PocketHost jest aktywna
- Sprawdź czy URL w zmiennych środowiskowych jest poprawny

## Monitoring i utrzymanie

- PocketHost Free tier ma limity, monitoruj użycie
- Regularnie rób backup danych
- Sprawdzaj logi w przypadku problemów

## Następne kroki

Po skonfigurowaniu PocketHost:
1. Przetestuj pełną funkcjonalność aplikacji
2. Skonfiguruj monitoring i alerty
3. Rozważ upgrade do płatnego planu dla większego ruchu
