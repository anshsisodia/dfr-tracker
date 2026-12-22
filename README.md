# DFR Tracker (private, Vercel)

Daily Field Report tracker — password ke peeche, sirf tumhare liye.
Data Google Sheet se server-side aata hai; sheet ka ID/link page ke code me nahi hai.

## Deploy steps (free, Vercel Hobby)

1. GitHub par naya repo banao (jaise `dfr-tracker`) aur ye saari files usme daalo.
2. Vercel (vercel.com) → Add New → Project → wo repo import karo.
   Framework: Other, root directory `./`, build command khaali. Deploy dabao.
3. Vercel project → Settings → Environment Variables me ye do daalo:
   - `DFR_PASSWORD` — jo password tum login me use karoge (sirf tumhe pata ho)
   - `DFR_SECRET` — ek lambi random line (jaise 40+ akshar ka koi bhi random text)
4. Deployments → latest → Redeploy (taaki env vars lag jayein).
5. Mila hua link kholo, password daalo — bas.

## Password badalna

Vercel → Settings → Environment Variables → `DFR_PASSWORD` ki value badlo → Redeploy.
Purana password turant band ho jayega.

## Quick-add sheet me bhi jaye (optional, Apps Script)

Bina iske quick-add entry sirf usi phone/browser me save hoti hai.
Sheet me likhne ke liye:

1. Apni DFR Google Sheet kholo → Extensions → Apps Script.
2. `apps-script/Code.gs` ka code wahan paste karo.
3. Code me `SECRET` ki value ek lambi random line rakho (DFR_SECRET se alag).
4. Deploy → New deployment → Web app → Execute as: Me,
   Who has access: Anyone → Deploy. Jo Web app URL mile, copy karo.
5. Vercel env me do aur daalo:
   - `APPS_SCRIPT_URL` — upar wala Web app URL
   - `APPS_SCRIPT_SECRET` — wahi SECRET jo Code.gs me rakha tha
6. Redeploy. Ab quick-add entry seedha sheet ki nayi row me jayegi.

## Notes

- Sheet "anyone with link can view" par honi chahiye, tabhi server data padh payega.
  Link page me kahin nahi dikhta, aur bina login data nahi milta.
- Columns: DATE | TOPIC | CONTENT TYPE | ROLE | PAGES | ACTION | FACEBOOK | TWITTER | YOUTUBE
- Duplicate entries ek hi baar count hoti hain.
- Login 30 din yaad rehta hai (httpOnly cookie). Galat password 10 baar try karne par
  10 minute rukna padega.

Sheet write-back: connected via Apps Script (quick-add seedha sheet me jaati hai).
