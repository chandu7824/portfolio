# Portfolio (MERN)
React (Vite) front end, Express API, MongoDB via Mongoose.

## Run locally
1. `npm run setup`
2. Optional: copy `server/.env.example` to `server/.env` and add your MongoDB Atlas URI. Without it the API serves `client/src/data.json` directly.
3. Terminal 1: `npm run server`. Terminal 2: `npm run client`. Open http://localhost:5173

## Edit content
Change `client/src/data.json`. Delete the Portfolio document in MongoDB to re-seed after edits.

## Deploy
Client: Vercel or Netlify (`client`, build `npm run build`, output `dist`). It falls back to bundled data if the API is down.
API: Render or Railway (`server`, start `npm start`, env `MONGO_URI`). Add a rewrite from `/api` to the API URL on the client host.
