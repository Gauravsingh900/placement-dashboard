# 📚 LEARN.md — Is project ko samjho, step by step

Gaurav, ye guide tumhare liye hai. Project ban gaya hai, ab isko **samajhna** hai taaki
interview mein confidently explain kar sako. Ek din mein ek section — jaldi mat karo.
Har section ke baad code mein woh file khol kar padho, comments Hinglish-friendly English mein hain.

---

## 1. Frontend vs Backend — sabse pehle ye clear karo

| | Frontend (`client/`) | Backend (`server/`) |
|---|---|---|
| Kahan chalta hai | User ke browser mein | Server (tumhare laptop / cloud) par |
| Kaam | Screen dikhana, button click lena | Data save karna, login check, rules lagana |
| Files | `index.html`, `styles.css`, `app.js` | `index.js`, `routes/`, `controllers/`, `config/` |
| Bhasha | HTML/CSS/JavaScript | Node.js (JavaScript hi hai!) |

**Restaurant analogy:** Frontend = waiter + menu (jo customer dekhta hai).
Backend = kitchen (jahan asal kaam hota hai). Database = store room.
Waiter order kitchen ko deta hai, kitchen khana bana kar wapas deta hai.
Bilkul waise hi browser API call bhejta hai, server jawab (JSON) bhejta hai.

## 2. Ek click ka poora safar (request lifecycle)

Jab tum "Add company" mein TCS save karte ho:

1. `client/app.js` form ka data leta hai
2. `fetch()` se **POST** request jaati hai `/api/companies` par, saath mein tumhara JWT token
3. `server/routes/api.js` dekhta hai: ye route `companyController.create` ko jayega
4. `middleware/auth.js` pehle token verify karta hai — galat token = `401` error
5. Controller validation karta hai (name khali hai toh `400` error)
6. SQL `INSERT` se company database mein save hoti hai
7. Server JSON jawab bhejta hai, frontend screen dobara render karta hai

Ye 7 steps interview mein bol diye toh aadha interview wahi clear.

## 3. REST API aur HTTP methods

REST matlab: har cheez ek **resource** hai (companies, tasks), aur action HTTP method se pata chalta hai.

| Method | Matlab | Is project mein example |
|---|---|---|
| GET | Data laao | `GET /api/companies` |
| POST | Naya banao | `POST /api/companies` |
| PUT | Poora update karo | `PUT /api/companies/3` |
| PATCH | Thoda sa update | `PATCH /api/tasks/2/toggle` |
| DELETE | Hata do | `DELETE /api/companies/3` |

**Status codes** jo hum use karte hain: `200` OK, `201` Created, `400` Bad input,
`401` Login chahiye, `404` Not found, `409` Already exists (duplicate email).

## 4. Auth kaise kaam karta hai (sabse important section)

**Register:** Password kabhi seedha save nahi hota. `bcrypt` usko ek one-way **hash**
mein badal deta hai — hash se password wapas nahi mil sakta. Database leak ho jaye
tab bhi password safe.

**Login:** Tum password dalte ho → server usko hash se compare karta hai → sahi hai
toh ek **JWT token** milta hai. Token ek signed digital ID card hai jisme tumhari
user id chhupi hai.

**Har request:** Frontend token header mein bhejta hai:
`Authorization: Bearer <token>`. Middleware token verify karke `req.user` set karta
hai. Phir har SQL query `WHERE user_id = ?` lagati hai — isiliye tum dusre user ka
data dekh hi nahi sakte.

Files padho: `server/controllers/authController.js`, `server/middleware/auth.js`

## 5. Database aur tables

SQLite ek file-based database hai (`server/data.db`) — alag server install nahi karna padta.
5 tables hain: `users`, `companies`, `dsa_topics`, `tasks`, `study_logs`.
Har table mein `user_id` hai jo `users.id` se juda hai — isko **foreign key** kehte hain.

SQL ki 4 basic queries is project mein har jagah hain:
`SELECT` (padho), `INSERT` (daalo), `UPDATE` (badlo), `DELETE` (hatao) — yahi **CRUD** hai.

⚠️ Ek important baat: hum queries mein `?` placeholder use karte hain
(`WHERE email = ?`). Isko **parameterized query** kehte hain — ye **SQL injection**
attack se bachata hai. Interview mein ye point zaroor bolna.

Files padho: `server/config/db.js`, koi bhi controller

## 6. Frontend ke concepts

- **DOM:** JavaScript se HTML badalna — `document.getElementById`, `innerHTML` se list render karna
- **Events:** `addEventListener('click'...)`, form submit par `e.preventDefault()`
- **fetch + async/await:** server se data laana bina page refresh kiye
- **localStorage:** JWT token browser mein save karna taaki refresh par logout na ho
- **Debounce:** search box mein har letter par API call nahi — 300ms ruk kar call
- **XSS protection:** `esc()` function user ke text ko safe banata hai render se pehle

File padho: `client/app.js` (upar se neeche, comments ke saath)

## 7. Stats aur streak ka logic

`GET /api/stats` server par SQL se ginati karta hai: status-wise companies
(`GROUP BY`), total DSA solved (`SUM`), study minutes, aur **streak** — aaj se peeche
ginte jao, jin dinon study log hai woh streak hai, ek din miss = streak khatam.

File padho: `server/controllers/statsController.js`

## 8. Khud try karo (seekhne ka asal tareeka)

1. Server chalao, demo account se login karo, ek company add/edit/delete karo
2. `server/data.db` ko DB Browser for SQLite mein khol kar tables dekho
3. Postman ya browser mein bina token ke `/api/stats` kholo — `401` dikhega
4. Ek naya status add karne ki koshish karo (db.js CHECK + controller + frontend badge)
5. Apna naam Overview par dikhane ka feature khud add karo

## 9. Interview Q&A — taiyaar jawab

**Q: Project ke baare mein batao.**
"Ye ek full-stack placement preparation dashboard hai jo main khud daily use karta hoon.
Frontend HTML/CSS/JS mein hai, backend Node.js Express REST API hai, database SQLite hai.
Users register karke apni company applications, DSA progress aur daily study track karte hain,
JWT authentication ke saath har user ka data alag aur secure rehta hai."

**Q: Password kaise store karte ho?**
"Plain text kabhi nahi. bcrypt se hash karke store karta hoon, login par hash compare hota hai."

**Q: JWT kya hai?**
"Ek signed token jo login ke baad milta hai. Har request ke saath bhejta hoon, server
signature verify karke user ko pehchanta hai — server ko session store nahi karna padta."

**Q: SQL injection se kaise bachte ho?**
"Parameterized queries use karta hoon — user input kabhi SQL string mein seedha nahi jodta."

**Q: SQLite kyun, MySQL kyun nahi?**
"Is scale par SQLite perfect hai — zero setup, ek file. Architecture aisi hai ki
database layer alag hai, bade scale par PostgreSQL par migrate kar sakte hain."

**Q: Sabse mushkil part kya tha?**
"Auth flow aur per-user data isolation — har query mein user_id filter lagana aur
token expiry handle karna. Aur streak calculation ki date logic."

**Q: Aage kya add karoge?**
"Email deadline reminders, resume analyzer, aur cloud deployment."

---

*Ek section roz, code khol kar. 7 din mein poora project tumhara apna ho jayega. 💪*

## 10. Deployment — project ko live link banana (Render)

**Deployment matlab:** project ko apne laptop se utha kar ek internet wale
computer (server) par rakhna, jo 24 ghante chale. Phir jo bhi link khole,
use dashboard dikhega — jaise Instagram ka link.

**Hum Render use karte hain** (free hai). Repo mein `render.yaml` file hai —
ye Render ke liye instruction card hai: "Node chalao, `npm install` karo,
phir `npm start` karo." Render GitHub repo se code utha kar khud chala deta hai,
aur ek link deta hai jaise `placement-dashboard.onrender.com`.

**3 cheezein jo code mein deployment ke liye badli:**
1. **Port:** laptop par port 5000 tha, Render apna port deta hai —
   isliye code `process.env.PORT` padhta hai. `0.0.0.0` par sunna matlab
   "bahar se bhi connection lo", sirf apni machine se nahi.
2. **Secret:** `JWT_SECRET` code mein nahi likhte; Render khud ek random
   secret bana kar environment variable mein deta hai.
3. **Health check:** `/api/health` ek chhota sa page hai jise Render
   baar-baar khol kar check karta hai ki server zinda hai.

**Free tier ki 2 baatein yaad rakho:**
- Server so jata hai jab koi use nahi karta — pehli baar link khulne mein
  30–50 second lag sakte hain. Normal hai.
- Disk **ephemeral** hai matlab asthayi — restart par database file mit
  jati hai. Isliye server har boot par demo account khud bana deta hai
  (`seedDemoIfEmpty`), taaki live link hamesha kaam kare. Asli permanent
  data ke liye aage PostgreSQL seekhenge.

**Interview line:** *"Maine app ko Render par deploy kiya hai — GitHub push
par auto-deploy hota hai, port aur secrets environment variables se aate
hain, aur health check endpoint se service monitor hoti hai."*
