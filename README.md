# TV Shop API

TVlar ro'yxati uchun CRUD API. NestJS va MongoDB asosida yozilgan.

## Texnologiyalar

- [NestJS](https://nestjs.com) (TypeScript)
- [MongoDB](https://www.mongodb.com) va Mongoose
- Swagger (API hujjatlari)

## Talablar

- Node.js (LTS versiya) va npm
- MongoDB: lokal server yoki [MongoDB Atlas](https://www.mongodb.com/atlas)

## O'rnatish

```bash
git clone https://github.com/BoburXO/TV-shop.git
cd TV-shop
npm install
```

Loyihaning asosiy papkasida `.env` faylini yarating:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/tv_shop
PORT=3000
```

| O'zgaruvchi | Tavsif | Majburiy |
|---|---|---|
| `MONGODB_URI` | MongoDB manzili | Ha |
| `PORT` | Server porti, standart qiymati `3000` | Yo'q |

> `.env` faylini GitHub'ga yuklamang.

## Ishga tushirish

```bash
# Ishlab chiqish rejimi
npm run start:dev

# Production
npm run build
node dist/main
```

## API hujjatlari

Server ishga tushgach, barcha endpointlar Swagger'da ko'rinadi va shu yerning o'zida sinab ko'riladi:

http://localhost:3000/docs

So'rovdagi ma'lumotlar tekshiriladi: sxemada yo'q maydon yuborilsa, server `400 Bad Request` qaytaradi.

## Render'ga deploy qilish

1. Render'da **New → Web Service** orqali shu repozitoriyni ulang.
2. Sozlamalarni kiriting:

   | Maydon | Qiymat |
   |---|---|
   | Build Command | `npm install --include=dev && npm run build` |
   | Start Command | `node dist/main` |

3. **Environment Variables** bo'limiga `MONGODB_URI` ni qo'shing. `PORT` ni Render o'zi beradi.

## Muallif

[Bobur Khatamov](https://github.com/BoburXO)
