# Budget-Friendly Travel Planner

A beginner-friendly MERN project using React, Vite, Tailwind CSS v4, Express, MongoDB and Mongoose.

## Features in this starter
- Create, view and delete trips
- Add and remove daily travel stops
- Store travel mode and lodging, transport and food costs
- Calculate total spent, remaining budget and daily totals
- Export a trip itinerary as PDF
- Basic weather preparation tips (informational only; no live forecast)

## Requirements
- Node.js and npm
- MongoDB Atlas account or local MongoDB
- VS Code

## Backend setup
1. Open a terminal in `backend`.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Put your MongoDB connection string in `.env` as `MONGO_URI`.
5. Run `npm run dev`.
6. Backend runs at `http://localhost:5000`.

## Frontend setup
1. Open another terminal in `frontend`.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the Vite URL, normally `http://localhost:5173`.

## API endpoints
- `GET /api/trips` - list trips
- `POST /api/trips` - create trip
- `GET /api/trips/:id` - get one trip
- `PUT /api/trips/:id` - update trip
- `DELETE /api/trips/:id` - delete trip
- `POST /api/trips/:id/stops` - add stop
- `DELETE /api/trips/:id/stops/:stopId` - delete stop

The weather guide is deliberately static/basic and does not claim to provide current weather data.
