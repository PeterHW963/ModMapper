# ModMapper developer guide

This guide sets up the React client, Go API, and PostgreSQL database for local development on Windows. Run the commands in PowerShell.

PS: NEED HELP MAKING DG FOR MAC DEVS

## 1. Install prerequisites and dependencies

Install Git, Node.js 24 with npm, Go 1.27.1 or newer, and Docker Desktop with Compose. Start Docker Desktop before setting up PostgreSQL. Install Python 3 if you plan to obtain development data yourself.

Check that PowerShell can find the tools:

```powershell
git --version
node --version
npm --version
go version
docker compose version
```

From the folder where you keep your projects, clone and enter the repo. If you already cloned it, open PowerShell in the repo root instead.

Run `npm ci` from repo root which installs the versions in `client/package-lock.json`. `go mod download` fetches the dependencies listed in the Go module.

```powershell
cd client
npm ci
cd ..

cd server
go mod download
```

Install Goose for database migrations and Air for automatic API rebuilds. These commands can run from the repo root or `server`.

```powershell
go install github.com/pressly/goose/v3/cmd/goose@latest
go install github.com/air-verse/air@latest

$goBin = go env GOBIN
if (-not $goBin) { $goBin = Join-Path (go env GOPATH) 'bin' }
$env:Path = "$goBin;$env:Path"
Get-Command goose, air
```

The 4 lines of command above sets up the go bin to be available for your current terminal.

To make these commands available in new terminals, run `$goBin` to display the directory and add it to your Windows user `Path` through **Edit environment variables for your account**. Open a new PowerShell terminal after saving the change.

## 2. Set up the environment files

Copy the two `.env` templates (one in repo root, one in `client` folder). 

The root [`.env.example`](../.env.example) contains all eight settings required by the API. Keep the defaults and replace the `POSTGRES_PASSWORD` placeholder with a local password before starting PostgreSQL. Leave values unquoted.

```dotenv
PORT=8080
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=modmapper
POSTGRES_USER=dev
POSTGRES_PASSWORD=replace-with-your-local-password
POSTGRES_SSLMODE=disable
FRONTEND_ORIGIN=http://localhost:5173
```

The [client template](../client/.env.development.example) provides the API URL. Keep this value when using the default API port:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

If you change the API port, update `VITE_API_BASE_URL` to match. If you change the frontend port, update `FRONTEND_ORIGIN` to the exact URL you open in the browser.

## 3. Start PostgreSQL and apply the schema

From the repo root, start the `db` service:

```powershell
docker compose up -d db
```

Then run the [Goose migration wrapper](../server/migrate.ps1) from the repo root. It reads the database settings from `.env` and applies the SQL in `server/migrations/`.

```powershell
.\server\migrate.ps1 -Action up
.\server\migrate.ps1 -Action status
```

The migration status should show the initial schema migration as applied. If a database volume already exists, use the password that initialized it. Editing `.env` alone does not change the existing PostgreSQL user's password.

## 4. Get the seed data

Seed data involves university data, you have 2 options to obtain it:

### Option 1. Ask @PeterHW963 for the data files

Ask **@PeterHW963** for the data files and copy it to the path `data/generated/university-refined.csv`. Adjust the source path if you saved the file elsewhere.

Continue to step 5 stated in in [data/README.md](../data/README.md).

### Option 2. Save the NUS page and generate the CSV

Follow steps 1-5 in [data/README.md](../data/README.md) to generate `data/generated/university-refined.csv`.

## 5. Seed development mappings

After the import succeeds, run the development seed from the repo root. This pipes the SQL into the `psql` client installed inside the `db` container. 

```powershell
Get-Content -Raw .\server\seeds\dev_mappings.sql | docker compose exec -T db psql -U dev -d modmapper -v ON_ERROR_STOP=1
```

The [seed SQL](../server/seeds/dev_mappings.sql) seeds some module mapping data. This step is optional once the mapping submission flow is implemented. Check with @PeterHW963 if it's ready.

## 6. Run and verify the app

In one PowerShell terminal, start from the repo root and launch the API with the help of [Air](../server/.air.toml). Keep this terminal open. Air rebuilds and restarts the API when Go files change.

```powershell
cd server
air
```

To start the API manually, run `go run ./cmd/api` from `server` in place of `air`.

In a second PowerShell terminal, start from the repo root and launch the frontend:

```powershell
cd client
npm run dev
```
