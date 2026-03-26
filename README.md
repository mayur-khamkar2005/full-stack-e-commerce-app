# NovaCart Commerce

Production-style MERN e-commerce application with:

- JWT authentication
- Role-based admin access
- Product catalog, detail, search, filters, pagination
- Wishlist, reviews, ratings
- Cart and checkout
- Order history
- Admin dashboard, product CRUD, order status management
- Optional SVG uploads with Cloudinary support

## Folder Structure

```text
collageproject/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── store/
│   │   └── utils/
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
└── README.md
```

## Environment Variables

Create these files from the provided examples:

- `server/.env`
- `client/.env`

### `server/.env`

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern-commerce
JWT_SECRET=replace-with-a-long-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### `client/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

## Install

```bash
npm install
npm install --prefix server
npm install --prefix client
```

## Seed Demo Data

```bash
npm run seed --prefix server
```

Seeded credentials:

- Admin: `admin@merncommerce.dev` / `Admin@12345`
- User: `user@merncommerce.dev` / `User@12345`

## Run

```bash
npm run dev
```

This starts:

- Client: `http://localhost:5173`
- Server: `http://localhost:5000`

## Production Build

```bash
npm run build
npm run start
```
