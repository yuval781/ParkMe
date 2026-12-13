# PARK ME – חונים במכללה

PARK ME היא אפליקציה שמראה לסטודנטים במכללה האקדמית תל אביב-יפו אילו חניות בחניון המכללה פנויות. סטודנטים מדווחים על כניסה (check-in) כשהם חונים ועל יציאה (check-out) כשהם עוזבים, וכך כולם רואים את תפוסת החניון בזמן אמת.
החניון כולל 200 חניות ב-10 שורות (A–J), ובהן חניות נכים, חניות סגל שמורות וחניות טעינה לרכב חשמלי.
השרת בנוי ב-Node.js וב-Express, מחולק ל-routes, ל-controllers ול-models, ומחזיר נתונים בפורמט JSON עבור שתי ישויות: חניות (spots) ורשומות חנייה (parkings). הנתונים נשמרים בבסיס נתונים MySQL.

## נתיבים (Routes)

| שיטת HTTP | פונקציית Model | פונקציית Controller | כתובת API | מה מוחזר |
|---|---|---|---|---|
| GET | `spotsModel.getAll` | `spotsController.getSpots` | `/api/spots` | מערך של כל החניות |
| GET | `spotsModel.getSummary` | `spotsController.getSummary` | `/api/spots/summary` | סיכום: פנויות, תפוסות, שמורות ומדווחות, ופנויות לפי שורה ולפי סוג |
| GET | `spotsModel.search` | `spotsController.searchSpots` | `/api/spots/search?status=free&type=ev` | חניות לפי סינון (`status`, `type`, `row`) |
| GET | `spotsModel.getById` | `spotsController.getSpotById` | `/api/spots/:id` | חנייה אחת, למשל `C-14`, או 404 |
| POST | `spotsModel.add` | `spotsController.addSpot` | `/api/spots` | שמירת חנייה חדשה, מחזיר אותה (201) |
| PUT | `spotsModel.update` | `spotsController.updateSpot` | `/api/spots/:id` | עדכון סוג/סטטוס, מחזיר את החנייה המעודכנת |
| DELETE | `spotsModel.remove` | `spotsController.deleteSpot` | `/api/spots/:id` | מחיקת חנייה, מחזיר הודעת אישור |
| GET | `parkingsModel.getAll` | `parkingsController.getParkings` | `/api/parkings` | מערך של כל רשומות החנייה |
| GET | `parkingsModel.getActive` | `parkingsController.getActiveParkings` | `/api/parkings/active` | רק החניות הפעילות (ללא שעת יציאה) |
| GET | `parkingsModel.search` | `parkingsController.searchParkings` | `/api/parkings/search?plate=12-345-67` | רשומות לפי סינון (`plate`, `spotId`) |
| GET | `parkingsModel.getById` | `parkingsController.getParkingById` | `/api/parkings/:id` | רשומה אחת, למשל `4`, או 404 |
| POST | `parkingsModel.add` | `parkingsController.addParking` | `/api/parkings` | check-in: שמירת רשומה, מחזיר אותה (201) |
| PUT | `parkingsModel.update` | `parkingsController.updateParking` | `/api/parkings/:id` | check-out או הארכה, מחזיר את הרשומה המעודכנת |
| DELETE | `parkingsModel.remove` | `parkingsController.deleteParking` | `/api/parkings/:id` | ביטול check-in, מחזיר הודעת אישור |

נתיבים נוספים ב-`app.js` (ללא controller):
- `GET /` – הודעת פתיחה: שם הפרויקט, תיאור קצר ורשימת הנתיבים.
- כל כתובת אחרת – סטטוס `404` ו-`{ "error": "Route not found", "path": "<הנתיב שהתבקש>" }`.

## הרצת השרת

דרישות: Node.js ו-MySQL מותקנים.

```bash
cd park-me-server
npm install
copy .env.example .env      # ב-Mac/Linux: cp .env.example .env
# לערוך את .env ולמלא את סיסמת ה-MySQL
npm run db:setup            # פעם אחת: יוצר את בסיס הנתונים parkme, הטבלאות והנתונים ההתחלתיים
npm start
```

השרת עולה בכתובת `http://localhost:3000`
