# PARK ME – חונים במכללה

PARK ME היא אפליקציה שמראה לסטודנטים במכללה האקדמית תל אביב-יפו אילו חניות בחניון המכללה פנויות. סטודנטים מדווחים על כניסה (check-in) כשהם חונים ועל יציאה (check-out) כשהם עוזבים, וכך כולם רואים את תפוסת החניון בזמן אמת.
החניון כולל 200 חניות ב-10 שורות (A–J), ובהן חניות נכים, חניות סגל שמורות וחניות טעינה לרכב חשמלי.
השרת בנוי ב-Node.js וב-Express, מחולק ל-routes, ל-controllers ול-models, ומחזיר נתונים בפורמט JSON עבור שתי ישויות: חניות (spots) ורשומות חנייה (parkings). הנתונים נשמרים בבסיס נתונים MySQL.

## נתיבים (Routes)

| שיטת HTTP | פונקציית Model | פונקציית Controller | כתובת API | מה מוחזר |
|---|---|---|---|---|
| GET | `Spot.getAll` | `spotsController.getSpots` | `/api/spots` | מערך של כל החניות |
| GET | `Spot.getAll` | `spotsController.getSummary` | `/api/spots/summary` | סיכום: פנויות, תפוסות, שמורות ומדווחות, ופנויות לפי שורה ולפי סוג |
| GET | `Spot.search` | `spotsController.searchSpots` | `/api/spots/search?status=free&type=ev` | חניות לפי סינון (`status`, `type`, `row`) |
| GET | `Spot.getById` | `spotsController.getSpotById` | `/api/spots/:id` | חנייה אחת, למשל `C-14`, או 404 |
| POST | `spot.save` | `spotsController.addSpot` | `/api/spots` | שמירה של חנייה חדשה, מחזיר הודעה וה-id |
| PUT | `Spot.updateStatus` | `spotsController.updateSpot` | `/api/spots/:id` | עדכון סטטוס של חנייה, או 404 |
| DELETE | `Spot.deleteById` | `spotsController.deleteSpot` | `/api/spots/:id` | מחיקת חנייה, או 404 |
| GET | `Parking.getAll` | `parkingsController.getParkings` | `/api/parkings` | מערך של כל רשומות החנייה |
| GET | `Parking.getActive` | `parkingsController.getActiveParkings` | `/api/parkings/active` | רק החניות הפעילות (ללא שעת יציאה) |
| GET | `Parking.search` | `parkingsController.searchParkings` | `/api/parkings/search?plate=12-345-67` | רשומות לפי סינון (`plate`, `spotId`) |
| GET | `Parking.getById` | `parkingsController.getParkingById` | `/api/parkings/:id` | רשומה אחת, למשל `4`, או 404 |
| POST | `parking.save` | `parkingsController.addParking` | `/api/parkings` | check-in: שמירת רשומה, מחזיר הודעה ו-insertedId |
| PUT | `Parking.update` | `parkingsController.updateParking` | `/api/parkings/:id` | check-out או הארכה, או 404 |
| DELETE | `Parking.deleteById` | `parkingsController.deleteParking` | `/api/parkings/:id` | ביטול check-in, או 404 |

נתיבים נוספים ב-`app.js` (ללא controller):
- `GET /` – הודעת פתיחה: שם הפרויקט, תיאור קצר ורשימת הנתיבים.
- כל כתובת אחרת – סטטוס `404` ו-`{ "error": "Route not found", "path": "<הנתיב שהתבקש>" }`.

## הרצת השרת

דרישות: Node.js ו-MySQL מותקנים.

1. ב-MySQL Workbench פותחים את `sql/parkme.sql` ומריצים אותו (פעם אחת). הוא יוצר את בסיס הנתונים `parkme`, את הטבלאות ואת הנתונים ההתחלתיים.
2. יוצרים בתיקייה `park-me-server` קובץ `.env` עם פרטי החיבור:
```
DB_USER=root
DB_PASSWORD=הסיסמה_של_MySQL
```
3. מריצים:
```bash
npm install
npm start
```

השרת עולה בכתובת `http://localhost:3000`
