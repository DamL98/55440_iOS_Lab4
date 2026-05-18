# Cel aplikacji

- Celem aplikacji jest pobranie i wyświetlanie danych o jakości powietrza według położenia usera, aplikacja przewiduje również sprawdzenie danych powietrza w innej miejsowości.

## Wykorzystane dane

     - Dane pobierane z telefonu to współrzędne geograficzne pobrane przy użyciu lokalizacji GPS urządzenia
     - Lokalizacja jest pobierana tylko po wejściu do ekranu i przy ręcznym odświeżeniu widoku

## Wykorzystane biblioteki i API

### Expo location

      - Pobieranie uprawnień i aktualnych współrzędnych GPS
      - requestForegroundPermissionAsync()
      - getCurrentPositionAsync()

### Expo-router

      - Struktura ekranu w folderze app

### React-native-safe-area-context

      - Bezpieczna przestrzeń na ekranie

### Open-Meteo Air Quality API

      - Pobranie danych o jakości powietrza
      - PM2.5
      - PM10
      - CO
      - NO2
      - O3
      - European QUI

## Przepływ danych w aplikacji

    - User otwiera ekran główny aplikacji
    - Apka sprawdza uprawnienia do lokalizacji, jeśli brak to wyświetla komunikat
    - Po uzyskaniu zgody apka pobiera aktualne współrzędne
    - Po pobraniu współrzędnych wykonywane jest zapytanie HTTP do API
    - API zwraca dane formacie JSON
    - Jest sprawdzenie, czy api response zawiera wartości np. PM2.5, PM10 albo AQI
    - Jeżeli dane są poprawne, wyświetlane zostają w komponencie AirQualityCard
    - Jeżeli brak danych lub błąd http, apka pokazuje odpowiedni komunikat
    - Dla porównania z miastem wykorzystywana jest lokalna lista miast z zapisanymi stałymi współrzędnymi w constants/cities.ts

    - zgoda na lokalizację -> pobranie GPS -> zapytanie do API -> sprawdzenie danych -> pokazanie wyniku albo błędu

## Lista ograniczeń i problemów napotkanych podczas realizacji

### Ograniczenia

      - Aplikacja wymaga dostępu do lokalizacji. Bez zgody użytkownika nie da się pobrać danych dla bieżącego miejsca
      - Wyniki zależą od dostępności internetu oraz działania zewnętrznego API Open-Meteo
      - Aplikacja nie pokazuje dokładnego adresu użytkownika, tylko współrzędne
      - Lista miast do porównania jest wpisana ręcznie w pliku constants/cities.ts
      - Uproszczona interpretacja AQI

### Problemy napotkane podczas realizacji

      - Obsłużenie przypadku,  w którym user nie nada uprawnień do lokalizacji
      - Zapytanie API nie może wykonać się przed pobraniem współrzędnych
      - Komunikat dla sytuacji, gdy API nie zwróci żadnych sensownych danych pomiarowych
