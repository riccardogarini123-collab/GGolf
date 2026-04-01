# GreenMatch — Context File per MVP Development

> Questo file fornisce tutto il contesto necessario per sviluppare l'MVP di GreenMatch. Leggilo prima di scrivere qualsiasi codice.

---

## 1. Cos'è GreenMatch

GreenMatch è un'app mobile che combina tre funzioni in un'unica piattaforma per la comunità golfistica italiana:

1. **Matching tra giocatori** — trovare partner per completare i gruppi di gioco
2. **Prenotazione tee time** — booking diretto dai campi partner (fase successiva)
3. **Community digitale** — classifiche, scorecard, rating, profili giocatore

Il nome del brand è **GreenMatch**. Il progetto è anche riferito come "GGolf" internamente.

---

## 2. Target Users

- **Golfisti italiani tesserati** (~93.000 FIG), soprattutto in Lombardia/Nord Italia per l'MVP
- **Età prevalente**: 40-60 anni, ma con apertura a Millennial e Gen Z
- **Capacità di spesa**: medio-alta (golf è sport premium)
- **Pain point principale**: difficoltà a trovare compagni di gioco, prenotazioni frammentate, nessuna community digitale

---

## 3. Core Features dell'MVP (Priority Order)

### 3.1 Feed Partite (Home Screen)
- Lista di partite aperte nella zona dell'utente (inizialmente "Milano e dintorni")
- Ogni card mostra: campo, data/ora, formato di gioco, buche (9/18), slot giocatori (occupati/liberi), costo, tag (Live, Stableford, Medal Play, Matchplay, Scramble)
- Filtri: Tutte, Oggi, Questa settimana, per formato (Stableford, Matchplay), per buche (9)
- Card cliccabile → dettaglio partita

### 3.2 Dettaglio Partita
- Info complete: campo, data, ora, formato, buche, range handicap, posti, costo, tipo (competitiva/amichevole)
- Lista giocatori iscritti con avatar, nome, HCP, rating, ruolo (organizzatore/confermato)
- Slot aperti visualizzati
- Azione: "Unisciti alla partita" (con prezzo)
- Azione secondaria: "Contatta l'organizzatore"
- Sezione pagamento (placeholder per MVP, "Prossimamente")

### 3.3 Crea Partita
- Form completo: selezione campo, data, tee time, formato di gioco, numero buche
- Formati supportati: Stableford, Medal Play, Matchplay, Skins, Scramble, Best Ball
- Gestione giocatori: organizzatore (auto-assegnato), invita amici, slot aperti alla community
- Toggle: aperta alla community sì/no, filtro handicap (min/max), competitiva sì/no
- Costo per giocatore con opzione green fee incluso
- Pubblica partita → appare nel feed

### 3.4 Scorecard (Score)
- Inserimento score buca per buca (griglia 9 buche alla volta)
- Visualizzazione score con codice colore: birdie (verde), par (neutro), bogey (rosso), eagle (oro)
- Sistema di approvazione peer-to-peer: ogni score deve essere approvato dai compagni di gioco (es. 2/3 o 3/3 approvazioni)
- Filtri: Da approvare, I miei score, Recenti
- Score approvati mostrano punti totali, lordo, e rating guadagnato

### 3.5 Classifica (Leaderboard)
- Tre tab: Individuale, Coppie, Vittorie
- Metriche ordinabili: Punti, HCP medio, Win rate, Birdie %
- Classifica mensile per zona (es. "Community Milano · Aprile 2026")
- Evidenziazione posizione dell'utente ("Tu")
- Sezione "Il tuo andamento" con stats: Vittorie, Win Rate, Δ HCP

### 3.6 Profilo Utente
- Card profilo con: nome, città, data iscrizione, HCP, rating stelle, livello
- Stats: partite giocate, campi visitati, vittorie, rating numerico
- Rating giocatore: media stelle, numero recensioni, percentuale score OK
- Storico ultime partite con risultati
- Sistema livelli community: Principiante (HCP 19-36), Amatore (13-18), Intermedio (7-12), Avanzato (3-6), Pro (0-2)

### 3.7 Notifiche
- Tipi: richiesta approvazione score, invito a partita, score approvato, cambio posizione classifica
- Azioni inline: Approva/Rifiuta score, Unisciti/Declina invito
- Badge contatore non lette

### 3.8 GreenMatch PRO (Upsell — placeholder)
- Banner premium nel profilo e nella classifica
- Prezzo: €9,99/mese
- Feature PRO: statistiche avanzate, analisi tendenze, confronto giocatori, prenotazione tee time prioritaria, pagamento in-app
- Per MVP: solo UI del banner, nessuna logica di pagamento

---

## 4. Data Model

### User
```
{
  id, name, initials, email,
  handicap: number,          // es. 8.4
  rating: number,            // stelle 1-5, es. 4.8
  city: string,              // es. "Milano"
  memberSince: date,
  level: enum,               // principiante|amatore|intermedio|avanzato|pro
  totalMatches: number,
  totalCourses: number,
  wins: number,
  ratingPoints: number,      // es. 1440
  avatarColor: string        // hex color per avatar iniziali
}
```

### Match (Partita)
```
{
  id,
  course: string,            // nome campo
  date: date,
  time: string,              // tee time
  format: enum,              // stableford|medal_play|matchplay|skins|scramble|best_ball
  holes: 9|18,
  hcpRange: { min, max },   // filtro handicap
  slots: number,             // posti totali (tipicamente 3-4)
  cost: number,              // euro per giocatore
  greenFeeIncluded: boolean,
  isCompetitive: boolean,
  isOpenToCommunity: boolean,
  organizer: userId,
  players: [userId],
  status: enum               // open|in_progress|completed
}
```

### Score
```
{
  id,
  matchId,
  playerId: userId,
  holes: [{ number, strokes, par }],   // array di 9 o 18 buche
  totalStrokes: number,
  totalPoints: number,                   // punti stableford o simile
  approvals: [{ userId, approved: boolean }],
  status: enum,                          // pending|approved|rejected
  ratingDelta: number                    // punti rating guadagnati
}
```

### Notification
```
{
  id, userId, type: enum,               // score_approval|match_invite|score_approved|ranking_change
  title, description, timestamp,
  read: boolean,
  actions: [{ label, type }],           // es. [{label:"Approva", type:"approve"}]
  relatedId                              // matchId o scoreId
}
```

---

## 5. Design System

### Colori
```
--green: #1A8C68          (primary)
--green-light: #E8F5EF    (background accenti)
--green-dark: #0A4D3A     (CTA, testi importanti)
--green-mid: #15B87E

--gold: #BA7517            (medal play, approvazioni pending, ranking)
--gold-light: #FFF6E6

--red: #E24B4A             (bogey, errori, badge)
--red-light: #FDECEC

--blue: #2563EB            (stableford, link)
--blue-light: #EEF2FF

--purple: #7C3AED          (matchplay)
--purple-light: #F3EEFF

--text: #1A1D21
--muted: #6B7280
--bg: #FFFFFF
--bg2: #F8F9FA
--bg3: #F1F3F5
--border: #E5E7EB
```

### Typography
- **Titoli**: Playfair Display (serif), 700, 24px per h1
- **Body**: DM Sans (sans-serif), weights 300-700
- **Numeri importanti** (score, stats): Playfair Display, 20px, 700

### Componenti UI Chiave
- **Match Card**: border-radius 16px, padding 16px, border 1px solid, hover con shadow
- **Tag/Pill**: border-radius 20px, font-size 11px, colori semantici per formato
- **Avatar**: cerchio con iniziali, colore personalizzato per utente
- **Slot giocatore**: cerchio 40px, dashed border se vuoto, solid+verde se occupato
- **Bottom Nav**: 5 tab (Partite, Crea, Score, Classifica, Profilo)
- **Toast**: notifica bottom, sfondo green-dark, testo bianco, auto-dismiss 2.5s
- **Toggle**: switch 44x24px, verde quando on
- **Bottone primario**: full-width, green-dark, border-radius 12px, 14px font

### Formato Mobile-First
Il prototipo è stato disegnato per iPhone (390x844px). L'MVP deve essere mobile-first ma responsive.

---

## 6. Business Context

### Revenue Model
1. **Commissione tee time**: 10% sul green fee (~€5 per booking). Target Anno 1: 30 campi, 54K prenotazioni, €270K
2. **Abbonamento PRO**: €9,99/mese. Target Anno 1: 2.000 abbonati, €157K
3. **Advertising** (dal mese 12): brand premium, banner in-app

### Go-to-Market
- **Fase 1 (Mesi 1-6)**: 10 campi pilota in Lombardia, 5.000 utenti, ambassador program
- **Fase 2 (Mesi 7-18)**: 30 campi, conversione Free→PRO, sales team
- **Fase 3 (Anno 2-3)**: Espansione Spagna e Portogallo

### Funding
- Pre-seed round: €300.000, valutazione pre-money €2-3M
- Allocazione: 40% sviluppo prodotto, 30% marketing, 20% operations, 10% buffer

### Break-Even
- Mese 18: ~2.800 tee time/mese + ~700 abbonati PRO

---

## 7. Mercato e Competitor

- **93.000** golfisti tesserati FIG in Italia, **345** campi
- **0,16%** penetrazione sulla popolazione (vs 2-4% UK/Svezia)
- **270** giocatori per campo vs **889** media europea
- Nessun competitor diretto in Italia con matching + booking + community
- Competitor parziali: GolfNow (solo booking, USA-focused), Golf Gamebook (solo scorecard), 18Birdies (USA)

---

## 8. Tech Stack per MVP — Setup Confermato

### Stack Consigliato (Allineato al tuo Setup)

Hai già installato tutto il necessario. **Usa questa stack:**

- **Frontend**: Next.js + Tailwind CSS (già installati ✅)
  - App Router per routing moderno
  - Componenti React per UI mobile-first
  - Tailwind per design system (colori GreenMatch predefiniti)
  - Next.js API Routes per backend minimo se necessario

- **Backend**: Supabase (account + client già installato ✅)
  - PostgreSQL database nativo
  - Supabase Auth (email, Google, Apple Sign-In)
  - Real-time subscriptions per notifiche live
  - Storage per avatar e immagini
  - Row-level security (RLS) per autorizzazioni

- **Database**: PostgreSQL su Supabase (pronto)
  - Schema: users, matches, scores, notifications, match_players
  - Migrations con Supabase CLI
  - Real-time subscriptions per aggiornamenti istantanei

- **Auth**: Supabase Auth (built-in)
  - Email + password per MVP
  - Google OAuth (opzionale, fase 2)
  - Apple Sign-In (opzionale, fase 2)

- **Deployment**: Vercel (Next.js native)
  - Preview deployments su GitHub PR
  - Environment variables per Supabase
  - Hosting gratuito per MVP

- **Versionamento**: Git + GitHub (già setup ✅)
  - Branching strategy: main, develop, feature branches
  - Claude Code integrato con GitHub

### Non Usare React Native per MVP

Il business plan suggeriva React Native, ma per l'MVP **conviene Next.js web app** perché:
- Deployment più veloce (Vercel vs App Store)
- Testing in browser senza build mobile
- Responsive design per mobile (viewport 390x844px dal prototipo)
- React Native sarà fase 2 se necessario

### Librerie Aggiuntive Essenziali

```
npm install:
- @supabase/supabase-js (client)
- zustand (state management semplice)
- next-intl (i18n per italiano + EU)
- date-fns (date handling)
- react-hook-form (form validation)
- framer-motion (animazioni leggere)
```

### Setup Iniziale

1. Create Next.js app: `npx create-next-app@latest ggolf --typescript --tailwind`
2. Installa Supabase client: `npm install @supabase/supabase-js`
3. Setup env vars: `.env.local` con `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Crea schema PostgreSQL (vedi sezione 9 sotto)
5. Push su GitHub, setup deployment Vercel

---

## 9. Database Schema Supabase

Copia-incolla questo SQL nella Supabase console per creare le tabelle:

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  initials TEXT NOT NULL,
  city TEXT DEFAULT 'Milano',
  handicap DECIMAL(5,1) DEFAULT 10.0,
  rating DECIMAL(3,1) DEFAULT 3.0,
  rating_points INTEGER DEFAULT 1200,
  level TEXT CHECK (level IN ('principiante', 'amatore', 'intermedio', 'avanzato', 'pro')) DEFAULT 'amatore',
  total_matches INTEGER DEFAULT 0,
  total_courses INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  avatar_color TEXT DEFAULT '#1A8C68',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT user_level CHECK (
    (level = 'principiante' AND handicap >= 19) OR
    (level = 'amatore' AND handicap BETWEEN 13 AND 18) OR
    (level = 'intermedio' AND handicap BETWEEN 7 AND 12) OR
    (level = 'avanzato' AND handicap BETWEEN 3 AND 6) OR
    (level = 'pro' AND handicap <= 2) OR
    handicap IS NULL
  )
);

-- Courses (Campi Golf)
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  city TEXT DEFAULT 'Milano',
  holes_count INTEGER DEFAULT 18,
  par INTEGER DEFAULT 72,
  handicap_index DECIMAL(5,1),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Matches (Partite)
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id),
  organizer_id UUID NOT NULL REFERENCES users(id),
  date DATE NOT NULL,
  time TIME NOT NULL,
  format TEXT CHECK (format IN ('stableford', 'medal_play', 'matchplay', 'skins', 'scramble', 'best_ball')) NOT NULL,
  holes INTEGER CHECK (holes IN (9, 18)) DEFAULT 18,
  hcp_min INTEGER DEFAULT 0,
  hcp_max INTEGER DEFAULT 36,
  slots INTEGER DEFAULT 4,
  cost DECIMAL(5,2) NOT NULL,
  green_fee_included BOOLEAN DEFAULT FALSE,
  is_competitive BOOLEAN DEFAULT FALSE,
  is_open_to_community BOOLEAN DEFAULT TRUE,
  status TEXT CHECK (status IN ('open', 'in_progress', 'completed')) DEFAULT 'open',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Match Players (Giocatori iscritti a partite)
CREATE TABLE match_players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES users(id),
  role TEXT CHECK (role IN ('organizer', 'confirmed', 'pending')) DEFAULT 'confirmed',
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(match_id, player_id)
);

-- Scores (Scorecard)
CREATE TABLE scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id),
  player_id UUID NOT NULL REFERENCES users(id),
  holes_data JSONB NOT NULL, -- [{ number: 1, strokes: 4, par: 4 }, ...]
  total_strokes INTEGER NOT NULL,
  total_points INTEGER NOT NULL,
  status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  rating_delta INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Score Approvals (Approvazioni score)
CREATE TABLE score_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  score_id UUID NOT NULL REFERENCES scores(id) ON DELETE CASCADE,
  approver_id UUID NOT NULL REFERENCES users(id),
  approved BOOLEAN NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(score_id, approver_id)
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  type TEXT CHECK (type IN ('score_approval', 'match_invite', 'score_approved', 'ranking_change')) NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  related_id UUID,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS (Row-Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE score_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Policies (Esempio base — adatta secondo necessità)
CREATE POLICY "Users can read their own profile" ON users
  FOR SELECT USING (auth.uid() = id OR true);

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Anyone can read open matches" ON matches
  FOR SELECT USING (is_open_to_community OR organizer_id = auth.uid());

CREATE POLICY "Users can create matches" ON matches
  FOR INSERT WITH CHECK (organizer_id = auth.uid());

CREATE POLICY "Users can read notifications for themselves" ON notifications
  FOR SELECT USING (user_id = auth.uid());
```

---

## 10. Lingua e Localizzazione

- L'app è in **italiano** per l'MVP
- Tutti i testi UI sono in italiano (vedi prototipo HTML)
- Terminologia golf standard italiana: "buche" (holes), "partita" (match), "campo" (course), "handicap" (HCP), "classifica" (leaderboard)
- Predisporre per i18n fin dall'inizio (espansione EU prevista)

---

## 11. Prototipo HTML di Riferimento

Il file `golf_community_app.html` nella root del progetto è il **prototipo interattivo completo** dell'app. Include:

- Tutte le schermate navigate via bottom nav
- Dati di esempio (giocatori, partite, score, classifica)
- Interazioni funzionanti: filtri, join partita, approva score, crea partita, notifiche
- Design system completo con CSS custom properties
- Layout mobile-first (390x844px simulato come "phone frame")

**Usalo come riferimento visivo e funzionale** per replicare esattamente l'esperienza nell'MVP reale.

---

## 12. Priorità MVP (Cosa Buildare Prima)

1. **Auth e onboarding** — registrazione, login, setup profilo con HCP
2. **Feed partite** — lista partite aperte con filtri
3. **Crea partita** — form completo per pubblicare una partita
4. **Dettaglio e Join** — visualizza dettaglio e unisciti
5. **Scorecard** — inserisci e approva score
6. **Classifica** — leaderboard mensile
7. **Profilo** — visualizza stats e storico
8. **Notifiche** — push e in-app per azioni social
9. **PRO subscription** — paywall e feature premium (fase 2)
10. **Tee time booking** — integrazione con campi (fase 2)

---

## 13. Non-Goals per MVP

- Pagamento in-app (solo placeholder "Prossimamente")
- Integrazione con sistemi tee sheet esterni (foreUP, Chrono Golf)
- Chat tra giocatori
- Funzionalità GPS/tracking in-round
- Analytics dashboard per i campi (B2B)
- Multi-lingua (solo italiano)

---

*Documento creato: Marzo 2026 — Fondatore: Riccardo Garini*
*Basato su: prototipo HTML (golf_community_app.html) e Business Plan (GreenMatch_BusinessPlan_2026.docx)*
