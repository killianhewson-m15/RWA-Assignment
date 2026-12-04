# Laptop Management

Rich Web Apps product management assignment built with Next.js,
TypeScript and PocketBase.

The app supports adding, listing, viewing, editing and deleting laptops.
Homepage text and navigation labels are retrieved from Redis.
The homepage image is hosted on Cloudinary and uses Next.js Image.
The admin page displays brand counts using Chart.js and Chartist.

## Requirements

- Node.js and npm
- PocketBase executable for your operating system
- Redis Cloud database
- Clerk application keys
- Internet access for Redis, Clerk, Cloudinary and chart libraries

## Install dependencies

Open a terminal in the project folder and run:

```bash
npm ci
npx playwright install chromium
```

## Configuration

Copy `.env.example` to `.env.local` and replace the placeholders.

Use your PocketBase superuser credentials, Redis connection settings
and the publishable and secret keys from the same Clerk application.

Keep `.env.local` out of Git.

## Start PocketBase

Place the PocketBase executable in the project root.

On Windows:

```powershell
.\pocketbase.exe serve
```

On Linux or macOS:

```bash
./pocketbase serve
```

The committed migrations define the products collection.
Keep the pb_migrations folder beside the executable.

Open http://127.0.0.1:8090/_/ and set up a superuser if this is a fresh
installation. Use matching credentials in `.env.local`.

Keep PocketBase running in its own terminal.

## Start Next.js

In a second terminal:

```bash
npm run dev
```

Open http://localhost:3000.

Restart Next.js after changing environment variables.

## Sample laptop data

`data/laptops.json` contains the ten sample laptops:
four Dell, four Lenovo and two Acer.

On a fresh installation, add these records through the Add laptop page.
Use the brand, model, price and description from the JSON file.

Do not add them again if the catalogue already contains the sample data.
The prices are demonstration data, not current retail prices.

The live PocketBase data directory is excluded from Git.

## Pages

| URL | Purpose |
| --- | --- |
| `/` | Redis-backed homepage |
| `/products` | Laptop catalogue |
| `/products/add` | Add a laptop |
| `/product?id=RECORD_ID` | View one laptop |
| `/products/edit?id=RECORD_ID` | Edit one laptop |
| `/admin` | Brand counts and two charts |

Replace RECORD_ID with a product ID from PocketBase.

The admin page is a statistics page. Its name does not implement
administrator access control.

## Redis

The homepage API creates the `homepage` and `navigation` keys if they
are missing, then retrieves their text from Redis.

Existing keys are not overwritten on each visit.
To update cached content, edit its value in Redis Insight or delete
the relevant key so the application recreates it from its defaults.

## Tests

Start Next.js and PocketBase before running tests.
Redis and the external services must also be available.

Begin with the ten sample laptops and avoid manually changing data
while the tests run.

```bash
npx playwright test
```

The suite contains 35 tests covering page behaviour, CRUD operations,
validation, varied text inputs, Redis responses, chart rendering and
a mobile layout check.

Tests use temporary records and attempt to remove them afterwards.

View the HTML report:

```bash
npx playwright show-report
```

The report is saved in `playwright-report`.
Copy the whole folder to preserve a run before running tests again.

These browser and API integration tests do not establish 100%
statement or branch coverage.

## Production build

```bash
npm run build
npm run start
```

Stop the development server before starting production on the same port.
PocketBase must remain running.

## Basis of the project

The project builds on the lecturer's demo application, labs,
lectures and assignment guides.

Record creation and editing use GET requests with URL parameters,
following the teaching examples. Deletion uses DELETE.