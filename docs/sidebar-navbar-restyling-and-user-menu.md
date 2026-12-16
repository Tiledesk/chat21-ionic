# Sidebar / Navbar restyling & user menu — note di lavoro

Branch: `features/sidebar-navbar-restyling`  
Scope: allineamento chrome Chat-ionic al dashboard (light theme), nuovo user menu, fix race su `roles` / progetto dopo reload e sotto 768px.

---

## Cosa abbiamo modificato

### Chrome (sidebar + navbar)
- Icone Lucide 36×36, font Geist sul chrome
- Token CSS light (`src/variables.scss`): sidebar, navbar, user-detail panel
- Avatar/status, separator, badge BETA Data Tables, WhatsApp (`AUT`), Data Tables (`DTB`)
- Support life-buoy + `mat-menu` (Help → dashboard `/support`; Feedback / What’s New esterni)
- Traduzioni IT: `EditProfile`, `LABEL_LOGOUT`, `HelpCenter`, `DataTables`, `LABEL_BUSY` (tutte le 15 lingue per busy)

### User menu (`app-sidebar-user-menu`)
- **UI** dal componente dashboard `appdashboard-sidebar-user-menu` (`sum-*`, Lucide)
- **Logica** da `app-sidebar-user-details` di questo branch (extends)
- `app-sidebar-user-details` resta nel codice ma **non** più collegato all’avatar in `app.component` (come in dashboard)
- Link attivi come su Chat: Edit profile, Logout, status/MPA  
- Solo display: Language, piano progetto (niente `goToSubscription` / Language → profilo)  
- Help Center rimosso dal nuovo menu  
- Badge busy allineato (14×14, `right/bottom: -3px`, sfondo `#fff`)
- Tooltip busy sull’icona status: **`matTooltip`** + `LABEL_BUSY` (classe `sum-busy-tooltip`, z-index overlay sopra `.sum-panel`)

### File principali toccati
| Area | Path |
|------|------|
| User menu | `src/app/components/sidebar-user-menu/*` (nuovo) |
| User details (logica) | `src/app/components/sidebar-user-details/sidebar-user-details.component.ts` |
| Sidebar | `src/app/components/sidebar/sidebar.component.{html,ts,scss}` |
| Navbar | `src/app/components/navbar/navbar.component.ts` |
| Conversations list | `src/app/pages/conversations-list/conversations-list.page.ts` |
| App shell | `src/app/app.component.html` |
| Shared module | `src/app/shared/shared.module.ts` |
| Tokens | `src/variables.scss` |
| Utils / API | `src/app/utils/utils.ts` (`hasRole` null-safe), `src/app/services/project_users/project-users.service.ts` |
| Support menu utils | `src/app/utils/support-utils.ts` |
| i18n | `src/assets/i18n/*.json` (en/it + `LABEL_BUSY` su tutte) |

> Nota: modifiche temporanee di confronto busy su **dashboard** (`tiledesk-dashboard`) sono state ripristinate; tooltip busy resta allineato tra dashboard e Chat.

---

## Cosa abbiamo risolto

### 1. Mat-menu support
Menu life-buoy allineato al dashboard (icone filled, Geist, label “Cosa c'è di nuovo”, posizione `top: 30px` + `position: relative`).

### 2. User menu al posto del pannello laterale sull’avatar
Click avatar → `app-sidebar-user-menu`; niente link dashboard che Chat non aveva già.

### 3. Piano accanto al nome progetto
Fallback su `project.profile.name` per piani moderni (Growth/Scale/Premium/…), non solo free/pro/enterprise.

### 4. Tooltip busy sull’icona status (user-menu)
Nel user panel si usa **`matTooltip`** (non tip CSS-only) con testo `LABEL_BUSY`; overlay CDK alzato (`sum-busy-tooltip`, z-index sopra `.sum-panel`) così resta allineato al dashboard e leggibile.

### 5. Race condition: icone sidebar / navbar / status spariti (reload e `< 768px`)
**Sintomo:** dopo reload o sotto breakpoint Ionic `md` (~768px) restavano poche icone (es. Chat + sound); status disponibilità nel user-menu vuoto.

**Cause:**
- `roles` dipendevano da `getProjectUserByProjectId`, chiamato **prima** di `projectUsersService.initialize()` (che avviene in `goOnLine`) → API falliva → `roles` vuoti
- Evento `storage:last_project` poteva arrivare prima dei subscriber (EventsService non tiene l’ultimo valore)
- Sotto 768px `ion-split-pane when="md"` remounta e rende la race più frequente
- `skip(1)` su `currentProjectUserAvailability$` (BehaviorSubject) poteva scartare lo status corrente

**Fix:**
- Idratazione immediata da `localStorage.last_project` (è già un `ProjectUser`) → `roles` / status subito
- Refresh API opzionale dopo, con catch
- Re-apply su `go:online`
- Applicato a: sidebar, navbar, conversations-list header, sidebar-user-details
- `hasRole` tollera `projectUser` null; `getProjectUserByProjectId` non chiama se service non inizializzato

### 6. Mobile mode — chiarimento
| Meccanismo | Soglia / regola |
|------------|-----------------|
| Lista/dettaglio (`checkPlatformIsMobile`) | `innerWidth < 768` |
| `ion-split-pane when="md"` | ~768px |
| Chrome UI nascosto (`IS_ON_MOBILE_DEVICE`) | user agent Android/iPhone (non width): navbar/sidebar non montate |
| CSS sidebar | anche `@media (max-width: 991px)` in `global.scss` |

---

## Verifica suggerita
1. Desktop > 768: sidebar completa, navbar (progetto / simulate / sound), user-menu con status + piano  
2. Resize < 768 e **reload**: icone sidebar/navbar ancora presenti; status nel user-menu valorizzato  
3. User-menu: Edit profile / Logout / Language display / piano; niente Help Center; tooltip busy su icona status  
4. Support mat-menu: Help apre dashboard support  

---

## Follow-up eventuali (non fatti)
- **Avatar sidebar Chat: icona busy presente, logica assente** — in `sidebar.component.html` c’è `*ngIf="IS_BUSY === true"` + badge `access_time`, ma in `sidebar.component.ts` `IS_BUSY` non viene mai assegnato (`listenTocurrentProjectUserUserAvailability$` aggiorna solo `IS_AVAILABLE` / `IS_INACTIVE`). Il user-menu invece sì (`isBusy` da project-user). Da collegare `IS_BUSY` (WS + idratazione da `last_project`) se si vuole il badge anche sull’avatar della sidebar.
- Allineare naming `id_project.id` vs `_id` ovunque in modo uniforme  
- Commit / PR (non richiesto in questa sessione)
