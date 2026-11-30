# MediSure AI

MediSure AI is an academic prototype for medicine package information. The Spring Boot backend serves the website, an AI text help center, and demo scan metadata. The scan interface does not perform OCR, medicine identification, authenticity assessment, or clinical diagnosis. Login and signup are demonstrations.

## Run on Windows

1. Install Java 21. This PC has it at `C:\Program Files\Java\jdk-21\bin\java.exe`.
2. Open PowerShell in the project folder.
3. If `medisure-ai.jar` is present, run `./run.ps1`. Otherwise build source with Maven using `mvn -f backend/pom.xml package`, then run `./run.ps1`.
4. At the secure prompt, enter your OpenAI API key for live AI answers. Press Enter to start the rest of the app without AI replies. Never put the key in source code, GitHub, or chat.
5. Keep the PowerShell window open. Visit `http://localhost:8080/help.html` for chat and `http://localhost:8080/dashboard.html` for the dashboard. Stop with Ctrl+C.

The default database is an embedded H2 file in `data/`. It needs no MySQL installation or password and persists demo scan metadata between runs. This directory is ignored by Git. If you specifically need MySQL, start the MySQL server, create the `mediscan` database with `database/setup.sql`, and run `./run.ps1 -UseMySql`.

## Architecture

- `web/`: responsive HTML, CSS, and JavaScript pages.
- `backend/`: Java 21 and Spring Boot 3.5 API, static site hosting, chat integration, and scan metadata storage.
- `tests/`: frontend and API contract checks.
- `SRS.md`: detailed software requirements specification.

The chat request travels from the browser to `POST /api/chat`, then to the OpenAI Responses API. Only typed conversation text is sent; images and scan history are not attached. The API key stays in the backend environment. The browser stores uploaded images locally, while the database stores demo scan metadata. The app is bound to `127.0.0.1` and is intended for a local demonstration.

## Family medicine reminders

Open `family.html` inside the app. Add a family member, then save each medicine with a daily time. You can edit, pause, resume, or delete reminders. The dashboard shows the next reminder. Family names, medicines, and reminder times stay in that browser's local storage and are not uploaded to the shared scan database. A tab of this website must remain open for the reminder timer to run. Browser notifications need permission and a secure origin; in-app reminders work while the page is open. Closed-browser and cross-device push reminders require authenticated accounts and a notification service, which this prototype does not yet provide.

## Verification

Run `mvn -f backend/pom.xml test` with Java 21 and Maven configured. The backend tests use an in-memory H2 database and a fake provider, so they do not require a live API key. Browser interaction and a live OpenAI reply must be checked separately using your own key.
