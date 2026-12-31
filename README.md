# Code Editor

A browser-based code editor built with React, Vite, Chakra UI, and Monaco Editor. Write code in multiple languages and execute it via the Piston API.

## Supported Languages

- JavaScript (18.15.0)
- TypeScript (5.0.3)
- Python (3.10.0)
- Java (15.0.2)
- C# (6.12.0)
- PHP (8.2.3)

## Configuration

By default, code execution uses `https://emkc.org/api/v2/piston`. You can override this endpoint with a Vite environment variable in `.env.local`:

```env
VITE_PISTON_API_URL=https://emkc.org/api/v2/piston
```

## Scripts

```bash
npm install      # install dependencies
npm run dev      # start the development server
npm run test     # run unit tests
npm run lint     # run ESLint
npm run build    # build for production
npm run preview  # preview the production build
```
