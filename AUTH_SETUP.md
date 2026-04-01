# Auth Integrációs Útmutató

## ✅ Mit kell tenni:

1. **Schema SQL frissítése (⚠️ FONTOS!)**
   - Nyisd meg a `database/schema.sql` és futtasd le MySQL Admin felületen
   - Ez létre fogja hozni az `users` táblát és frissíteni fogja a `tasks` / `todos` táblákat

2. **Adatbázis kapcsolat ellenőrzése**
   - Győződj meg, hogy az `lib/db.js` helyes MySQL adatok tartalmaznak

3. **Environment változók**
   - Add hozzá a `.env.local` fájlhoz (ha nincs, hozd létre):
   ```
   JWT_SECRET=your-very-secure-secret-key-change-this
   ```

## 🔄 Működés:

### Login Oldal (`/auth/login`)
- **Belépés**: Felhasználónév + Jelszó
- **Regisztráció**: Felhasználónév + Email + Jelszó + Név (opcionális)
- Token localStorage-ba mentődik

### Token Kezelés
- `localStorage.getItem('token')` - JWT token
- `localStorage.getItem('userId')` - Felhasználó ID
- `localStorage.removeItem('token')` - Kijelentkezés

## 📝 API Végpontok:

```
POST /api/auth/register   - Új felhasználó regisztrálása
POST /api/auth/login      - Bejelentkezés
POST /api/auth/logout     - Kijelentkezés
```

## 🔐 Protected Routes (még frissítendő):

Az alábbi route-okat frissíteni kell, hogy csak hitelesített felhasználók férhessenek hozzá:
- `/api/tasks` - User_id szűrés szükséges
- `/api/todos` - User_id szűrés szükséges
- `/api/categories` - User_id szűrés szükséges
- `/api/stats` - User_id szűrés szükséges

Authentication header: `Authorization: Bearer <token>`

## 🔗 Következő lépések:

1. Login oldal integration az app helyébe (redirects)
2. API route-ok frissítése JWT hitelesítéssel
3. Session check az oldalsávban (Logout gomb megjelenítése)
4. Tasks/Todos API-k frissítése user_id szűréssel

---

**Jelenlegi állapot**: ✅ Login/Register UI + API Skeleton
**Szükséges**: 🔧 API route-ok frissítése + Session Management
