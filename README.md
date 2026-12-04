# CineBook – Sistem de rezervare a biletelor la cinema

## Descrierea proiectului

**CineBook** este o aplicație web full-stack destinată simplificării procesului de rezervare a biletelor la cinematograf. Utilizatorii pot vizualiza filmele disponibile, consulta programul proiecțiilor, selecta locurile dorite și efectua rezervări prin intermediul unei interfețe moderne și interactive.

Proiectul urmărește digitalizarea procesului de rezervare și gestionare a biletelor, oferind o experiență simplă și intuitivă utilizatorilor.

## Funcționalități principale

- **Catalog de filme** – afișarea filmelor disponibile.
- **Căutare și filtrare** – identificarea filmelor după titlu și gen.
- **Autentificare și înregistrare** – crearea conturilor și conectarea utilizatorilor.
- **Gestionarea cinematografelor** – administrarea sălilor și a locurilor.
- **Gestionarea proiecțiilor** – administrarea programului și a prețurilor biletelor.
- **Selectarea locurilor** – afișarea locurilor disponibile și ocupate.
- **Rezervarea biletelor** – selectarea locurilor și calcularea automată a prețului total.
- **Gestionarea rezervărilor** – crearea, modificarea și anularea rezervărilor.
- **Actualizarea disponibilității** – locurile rezervate devin ocupate, iar cele asociate rezervărilor anulate sunt eliberate.

## Tehnologii utilizate

| Componentă | Tehnologie |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Bază de date | Microsoft SQL Server |
| Autentificare | JWT, bcryptjs |
| Comunicare | REST API |
| Versionare | Git, GitHub |

## Arhitectura aplicației

Aplicația CineBook utilizează o arhitectură de tip client-server, structurată în trei componente principale:

1. **Frontend:** dezvoltat în React, oferă interfața grafică și permite utilizatorilor să interacționeze cu aplicația.
2. **Backend:** dezvoltat cu Node.js și Express.js, gestionează logica aplicației, autentificarea și solicitările API.
3. **Baza de date:** Microsoft SQL Server stochează și organizează informațiile despre utilizatori, filme, săli, locuri, proiecții și rezervări.

## Structura bazei de date

Baza de date conține următoarele tabele principale:

- `Users` – informații despre utilizatori.
- `Movies` – informații despre filme.
- `CinemaHalls` – sălile de cinema.
- `Seats` – locurile disponibile în fiecare sală.
- `Showtimes` – programul proiecțiilor.
- `Bookings` – rezervările efectuate.
- `BookingSeats` – asocierea dintre rezervări și locurile selectate.

Relațiile dintre tabele asigură integritatea datelor și permit gestionarea corectă a rezervărilor.

## Instalare și configurare

### Cerințe preliminare

- Node.js și npm
- Microsoft SQL Server Express
- SQL Server Management Studio (SSMS)

### 1. Clonarea repository-ului

```bash
git clone https://github.com/123scoropad/CineBook.git
cd CineBook
```

### 2. Configurarea backend-ului

```bash
cd backend
npm install
```

Creează un fișier `.env` în directorul `backend` și configurează conexiunea la baza de date:

```env
PORT=3005
DB_SERVER=.\SQLEXPRESS
DB_DATABASE=CineBookDB
JWT_SECRET=cheia_ta_secreta
JWT_EXPIRES_IN=2d
```

Configurează conexiunea conform instanței SQL Server instalate local.

Pornește serverul:

```bash
npm run dev
```

### 3. Configurarea frontend-ului

Deschide un terminal separat și execută:

```bash
cd frontend
npm install
```

Creează fișierul `.env` în directorul `frontend`:

```env
VITE_API_URL=http://localhost:3005/api
```

Pornește aplicația:

```bash
npm run dev
```

Aplicația va fi disponibilă, implicit, la adresa:

`http://localhost:5173`

## Obiectivul proiectului

Scopul proiectului CineBook este dezvoltarea unei aplicații web care demonstrează utilizarea tehnologiilor moderne pentru dezvoltarea full-stack, gestionarea bazelor de date relaționale, implementarea operațiilor CRUD, autentificarea utilizatorilor și realizarea unui sistem funcțional de rezervare a biletelor.

## Autor

Proiect universitar realizat în cadrul activităților practice de dezvoltare software.
