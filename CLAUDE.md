# Anagrafica — Documentazione Progetto

## Panoramica

**Anagrafica** è un'applicazione e-commerce per la gestione di articoli e ordini. Il progetto è composto da tre sotto-progetti e un database, orchestrabili tramite Docker Compose.

| Componente | Tecnologia | Porta | Scopo |
|---|---|---|---|
| API | Spring Boot 3 / Java 21 | 8080 | Backend REST + Swagger |
| Frontend | Angular 21 | 4200 | Shop per clienti |
| Backend (admin) | React 19 + Vite | 5173 / 3000 | Pannello amministrativo |
| Database | MariaDB 11 | 3306 | Persistenza dati |

---

## Architettura

```
Frontend Angular :4200          Backend React Admin :5173
       │                                    │
       └──────────────┬─────────────────────┘
                      ▼
          API Spring Boot :8080
          └─ /api/articoli
          └─ /api/ordini
          └─ /swagger-ui.html
                      │
                      ▼
              MariaDB :3306
              database: anagrafica
```

---

## Avvio Rapido

### Tutto con Docker (DB + API)
```bash
docker-compose up --build
```

### Sviluppo locale completo

```bash
# Terminale 1 – Database
docker-compose up db

# Terminale 2 – API Spring Boot
cd API && ./mvnw spring-boot:run

# Terminale 3 – Frontend Angular
cd Frontend/anagrafica-fe && npm install && npm start

# Terminale 4 – Admin React
cd Backend/anagrafica-BE && npm install && npm run dev
```

---

## 1. API — Spring Boot (Java 21)

**Percorso:** [API/](API/)

### Stack e dipendenze principali

| Dipendenza | Versione | Scopo |
|---|---|---|
| Spring Boot | 3.5.14 | Framework REST |
| spring-boot-starter-web | — | Controller REST |
| spring-boot-starter-data-jpa | — | ORM/Hibernate |
| spring-boot-starter-validation | — | Validazione bean |
| spring-boot-starter-actuator | — | Health check |
| mariadb-java-client | runtime | Driver JDBC |
| springdoc-openapi-starter-webmvc-ui | 2.5.0 | Swagger UI |
| Lombok | 1.18.32 | Code generation |

### Configurazione ([API/src/main/resources/application.properties](API/src/main/resources/application.properties))

```properties
spring.application.name=demo

spring.datasource.url=jdbc:mariadb://localhost:3306/anagrafica
spring.datasource.username=admin
spring.datasource.password=secret
spring.datasource.driver-class-name=org.mariadb.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MariaDBDialect

springdoc.api-docs.path=/api-docs
springdoc.swagger-ui.path=/swagger-ui.html
```

### Struttura package

```
API/src/main/java/
├── anagrafica/demo/
│   └── Application.java          ← entry point
├── Entity/
│   ├── Articolo.java
│   ├── Ordine.java
│   ├── ArticoliOrdine.java
│   └── StatoOrdine.java          ← enum
├── Controller/
│   ├── ArticoloController.java
│   └── OrdineController.java
├── Service/
│   ├── ArticoloService.java
│   └── OrdineService.java         ← nota: typo nel nome file
├── Repository/
│   ├── ArticoloRepository.java
│   ├── OrdineRepository.java
│   └── ArticoliOrdineRepository.java
└── Configuration/
    └── CorsConfig.java
```

### Entità

#### Articolo (`articoli`)
```java
int    id           PK, auto-increment
String nome
String description
Double prezzo       NOT NULL
```

#### Ordine (`ordini`)
```java
int          id              PK, auto-increment
LocalDateTime data           set automaticamente al salvataggio
String        metodoPagamento
double        totale          calcolato dal service
StatoOrdine   statoOrdine    enum
List<ArticoliOrdine> articoli  OneToMany, CascadeType.ALL
```

#### ArticoliOrdine
```java
int     id         PK, auto-increment
Articolo articolo  ManyToOne
Ordine   ordine    ManyToOne, ON DELETE CASCADE
int      quantita
```

#### StatoOrdine (enum)
```
NUOVO | IN_ELABORAZIONE | IN_TRANSITO | SPEDITO | CONSEGNATO | ANNULLATO
```

### Endpoint REST

#### Articoli — `/api/articoli`

| Metodo | Endpoint | Risposta | Descrizione |
|---|---|---|---|
| GET | `/api/articoli` | `200 [Articolo]` | Lista completa |
| GET | `/api/articoli/{id}` | `200 Articolo` | Singolo articolo |
| POST | `/api/articoli` | `201 Articolo` | Crea articolo |
| PUT | `/api/articoli/{id}` | `200 Articolo` | Aggiorna articolo |
| DELETE | `/api/articoli/{id}` | `204` | Cancella articolo |

**Body POST/PUT:**
```json
{
  "nome": "Prodotto XYZ",
  "description": "Descrizione del prodotto",
  "prezzo": 29.99
}
```

#### Ordini — `/api/ordini`

| Metodo | Endpoint | Risposta | Descrizione |
|---|---|---|---|
| GET | `/api/ordini` | `200 [Ordine]` | Lista completa |
| GET | `/api/ordini/{id}` | `200 Ordine` | Singolo ordine |
| POST | `/api/ordini` | `201 Ordine` | Crea ordine |
| DELETE | `/api/ordini/{id}` | `204` | Cancella ordine |

**Body POST:**
```json
{
  "articoli": [
    { "articolo": { "id": 1 }, "quantita": 2 }
  ],
  "metodoPagamento": "CARTA",
  "totale": 59.98,
  "statoOrdine": "NUOVO"
}
```

> Il `totale` viene ricalcolato lato server da `OrdineService.save()`, così come `data` viene impostata a `LocalDateTime.now()`.

### Logica di business

**ArticoloService**
- `findAll()` — recupera tutti
- `findById(id)` — lancia `RuntimeException` se non trovato
- `save(articolo)` — persiste nuovo articolo
- `update(id, articolo)` — aggiorna nome, prezzo, descrizione
- `delete(id)` — rimuove articolo

**OrdineService** (`OrdineService.java`)
- `findAll()` / `findById(id)` — recupero
- `save(ordine)` — calcola totale, imposta data, gestisce back-reference su `ArticoliOrdine`
- `delete(id)` — rimuove ordine e articoli associati (cascade)

### CORS

```java
Origini: http://localhost:4200 | http://localhost:3000 | http://localhost:5173
Metodi:  GET, POST, PUT, DELETE, OPTIONS
Headers: * (tutti)
Credentials: true
```

### Dockerfile

Processo multi-stage: build Maven → copia JAR → espone porta `8080`.

### Query repository aggiuntive

**ArticoloRepository**
```java
findByPrezzo(Double prezzo)
findByNomeContainingIgnoreCase(String nome)
findByDescriptionContainingIgnoreCase(String description)
```

**ArticoliOrdineRepository**
```java
deleteByOrdineId(int ordineId)
```

---

## 2. Frontend — Angular 21

**Percorso:** [Frontend/anagrafica-fe/](Frontend/anagrafica-fe/)

### Stack

| Pacchetto | Versione |
|---|---|
| @angular/core | 21.2.0 |
| @angular/material | 21.2.9 |
| @angular/ssr | 21.2.9 |
| rxjs | 7.8.0 |
| express | 5.1.0 |
| TypeScript | ~5.9.2 |

### Struttura

```
src/app/
├── app.ts / app.html / app.css         ← root component
├── app.routes.ts                        ← routing
├── app.config.ts                        ← DI providers
├── components/
│   ├── navbar/                          ← barra navigazione + badge carrello
│   ├── catalogo/                        ← griglia prodotti
│   └── carrello/                        ← tabella carrello + checkout
├── services/
│   ├── articolo.service.ts
│   ├── ordine.service.ts
│   └── carrello.service.ts
└── models/
    ├── articolo.model.ts
    └── ordine.model.ts
```

### Routing

```typescript
''         → redirect a 'catalogo'
'catalogo' → CatalogoComponent
'carrello' → CarrelloComponent
```

### Modelli TypeScript

```typescript
interface Articolo {
  id: number;
  nome: string;
  description: string;
  prezzo: number;
}

interface CartItem {
  articolo: Articolo;
  quantita: number;
}

interface CreaOrdineRequest {
  articoli: { articolo: { id: number }; quantita: number }[];
  metodoPagamento: string;
  data: string;
  totale: number;
  statoOrdine: string;
}
```

### Servizi

**ArticoloService**
```typescript
getAll(): Observable<Articolo[]>
// GET http://localhost:8080/api/articoli
```

**OrdineService**
```typescript
creaOrdine(ordine: CreaOrdineRequest): Observable<unknown>
// POST http://localhost:8080/api/ordini
```

**CarrelloService** (state management con `BehaviorSubject`)
```typescript
getItems(): Observable<CartItem[]>
getCount(): Observable<number>         // somma quantità
getTotale(): Observable<number>        // somma prezzo × quantità
aggiungi(articolo): void               // +1 se esiste, altrimenti push
decrementaQuantita(id): void           // -1 o rimuove se qty=1
rimuovi(id): void
svuota(): void
getSnapshot(): CartItem[]              // accesso sincrono
```

### Componenti

**NavbarComponent** — toolbar Material con link a Catalogo/Carrello e badge reattivo (count via `toSignal()`).

**CatalogoComponent**
- `ngOnInit()` carica articoli via `ArticoloService`
- Mostra spinner durante il caricamento, messaggio di errore se KO
- Griglia di `mat-card` con bottone "Aggiungi al carrello"
- Snackbar di conferma dopo aggiunta

**CarrelloComponent**
- Tabella Material con colonne: nome, prezzo unitario, quantità (+/-), subtotale, rimuovi
- Pulsante "Acquista": crea ordine → svuota carrello → naviga al catalogo → snackbar conferma

### Material components usati

`MatToolbar`, `MatButton`, `MatIcon`, `MatBadge`, `MatCard`, `MatTable`, `MatProgressSpinner`, `MatDivider`, `MatSnackBar`

### Comandi

```bash
npm start                          # ng serve → :4200
npm run build                      # produzione
npm test                           # unit test
npm run serve:ssr:anagrafica-fe    # SSR con Express
```

---

## 3. Backend Admin — React + Vite

**Percorso:** [Backend/anagrafica-BE/](Backend/anagrafica-BE/)

### Stack

| Pacchetto | Versione |
|---|---|
| React | 19.2.5 |
| Vite | 8.0.10 |
| TypeScript | ~6.0.2 |
| react-router-dom | 7.14.2 |
| Tailwind CSS | 4.2.4 |
| lucide-react | 1.14.0 |

### Struttura

```
src/
├── main.tsx              ← entry point
├── App.tsx               ← root + routing + navbar
├── pages/
│   ├── ArticoliPage.tsx  ← CRUD prodotti
│   └── OrdiniPage.tsx    ← visualizzazione ordini
```

### Routing

```typescript
'/'         → redirect a '/articoli'
'/articoli' → ArticoliPage
'/ordini'   → OrdiniPage
```

### Pagine

**ArticoliPage**
- Tabella con colonne: ID, Nome, Descrizione, Prezzo, Modifica, Elimina
- Modal "Aggiungi Articolo" → `POST /api/articoli`
- Modal "Modifica" (pre-compilato) → `PUT /api/articoli/{id}`
- Icona cestino (Trash2) → `DELETE /api/articoli/{id}`
- Loading state sui pulsanti durante le operazioni

**OrdiniPage**
- Tabella con righe espandibili (accordion)
- Colonne master: ID, Data, Metodo Pagamento, Totale
- Riga espansa: tabella annidata con articolo, prezzo unitario, quantità, subtotale
- Formato data: `HH:MM - DD/MM/YYYY`

### Interfacce TypeScript (interne)

```typescript
interface Articolo { id: number; nome: string; description: string; prezzo: number; }
interface ArticoloOrdine { id: number; articolo: Articolo; quantita: number; }
interface Ordine { id: number; data: string; metodoPagamento: string; totale: number; articoli: ArticoloOrdine[]; }
```

### Chiamate API

Tutte le chiamate usano `fetch()` verso `http://localhost:8080`:

```
GET    http://localhost:8080/api/articoli
POST   http://localhost:8080/api/articoli       body: { nome, description, prezzo }
PUT    http://localhost:8080/api/articoli/{id}  body: { nome, description, prezzo }
DELETE http://localhost:8080/api/articoli/{id}
GET    http://localhost:8080/api/ordini
```

### Comandi

```bash
npm run dev      # Vite dev server → :5173
npm run build    # produzione in /dist
npm run preview  # preview build locale
npm run lint     # ESLint
```

---

## 4. Database — MariaDB 11

### Schema tabelle (generato da Hibernate `ddl-auto=update`)

```sql
CREATE TABLE articoli (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(255),
  description LONGTEXT,
  prezzo      DOUBLE NOT NULL
);

CREATE TABLE ordini (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  data              DATETIME,
  metodo_pagamento  VARCHAR(255),
  totale            DOUBLE,
  stato_ordine      VARCHAR(255)
);

CREATE TABLE articoli_ordine (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  articolo_id INT,
  ordine_id   INT,
  quantita    INT,
  FOREIGN KEY (articolo_id) REFERENCES articoli(id),
  FOREIGN KEY (ordine_id)   REFERENCES ordini(id) ON DELETE CASCADE
);
```

### Credenziali

```
Host:     localhost (o "db" all'interno di Docker)
Porta:    3306
Database: anagrafica
User:     admin
Password: secret
Root:     rootsecret
```

---

## 5. Docker Compose

**File:** [docker-compose.yaml](docker-compose.yaml)

Avvia due servizi: `db` (MariaDB) e `api` (Spring Boot). Frontend e Backend admin vanno avviati separatamente in locale durante lo sviluppo.

```
Rete interna: anagrafica-net (bridge)
Volume:       mariadb_data (persistenza DB)
```

```bash
docker-compose up --build     # avvio completo
docker-compose logs -f        # log in streaming
docker-compose down           # stop e rimozione container
```

---

## 6. Configurazione VSCode

**[.vscode/launch.json](.vscode/launch.json)** — debug Spring Boot direttamente da VSCode:
- Main class: `anagrafica.demo.Application`
- Project: `demo`
- Variabili d'ambiente da `.env` nella root

**[.vscode/settings.json](.vscode/settings.json)**
```json
{ "java.configuration.updateBuildConfiguration": "interactive" }
```

---

## 7. Flusso di dati — Acquisto utente (Angular)

```
CatalogoComponent.ngOnInit()
  → ArticoloService.getAll()
  → GET /api/articoli
  ← [Articolo[]] visualizzati come card

Utente clicca "Aggiungi al carrello"
  → CarrelloService.aggiungi(articolo)
  → BehaviorSubject aggiornato
  → NavbarComponent aggiorna badge

Utente clicca "Acquista" nel CarrelloComponent
  → build CreaOrdineRequest
  → OrdineService.creaOrdine()
  → POST /api/ordini
    ← OrdineService.save():
       calcola totale, imposta data, salva Ordine + ArticoliOrdine
  ← Ordine creato
  → CarrelloService.svuota()
  → navigate('/catalogo') + snackbar successo
```

---

## 8. Note e aree di miglioramento

| Voce | Dettaglio |
|---|---|
| Typo | `OrdineService.java` — manca la "v" nel nome file |
| URL hardcoded | `http://localhost:8080` in tutti i servizi Angular e React — da esternalizzare in environment/config |
| CORS hardcoded | Origini fisse — da parametrizzare per ambienti prod |
| Error handling | `RuntimeException` generica in API — sostituire con custom exceptions e `@ControllerAdvice` |
| Autenticazione | Assente — aggiungere Spring Security + JWT per proteggere gli endpoint admin |
| Validazione | Annotazioni `@Valid` presenti ma da rafforzare con custom validators |
| Paginazione | Assente su liste potenzialmente grandi |
| Test | Nessun test unitario/integrazione presente |
| SSR Angular | Configurato ma non attivamente sfruttato |
