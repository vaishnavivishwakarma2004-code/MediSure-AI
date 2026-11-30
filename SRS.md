# MediSureAI Software Requirements Specification

**Version:** 1.0 draft  
**Date:** 24 November 2026  
**Project type:** Academic web application  
**Repository name:** MediSure-AI  
**Product name used in this document:** MediSure AI

The public-facing website uses MediSure AI. Some internal Java package and class names retain the original MediScan naming; they are implementation identifiers.

## 1 Introduction

### 1.1 Purpose

This SRS defines the required behavior, interfaces, data, quality constraints, and acceptance criteria for MediSureAI. It is intended for the project team, supervisor, reviewers, developers, and testers. Each requirement has an identifier so that implementation and testing can be traced back to the specification.

### 1.2 Scope

MediSureAI is intended to help a user capture medicine packaging images, extract visible label information, organize scan history, and ask an AI assistant about the application and general packaging terminology. Its output is informational. It must not make a definitive authenticity, clinical safety, diagnosis, prescription, or dosage claim.

The current repository is a **prototype**. Its chat backend and local database storage for **demo scan metadata** are implemented. Actual image OCR, medicine identification, real accounts, and authenticity checks are not implemented. Sections marked **Target** specify the work needed for the complete application; they must not be described as current behavior in a presentation or demonstration.

### 1.3 Definitions

| Term | Meaning |
|---|---|
| OCR | Optical character recognition: extracting visible text from an image. |
| Scan | A user-submitted front package image, with an optional back image, and its resulting record. |
| Observation | Text or a field that a system extracted from an image, with its source and confidence. |
| Verification | A check against an authoritative external source. No such source is connected in the current prototype. |
| Demo record | Fictional data used to show the interface; it is not inferred from an uploaded image. |
| PII | Personally identifiable information, such as a name or email address. |

### 1.4 References

- [README.md](README.md) — current setup, features, and limitations.
- `backend/src/main/java/com/mediscan/chat/` — Spring Boot API implementation.
- `web/` — current browser interface.
- `database/setup.sql` — MySQL database creation script.

## 2 Overall Description

### 2.1 Users and Actors

| Actor | Responsibility |
|---|---|
| Visitor | Opens the application, views guidance and sample content. |
| Registered user | **Target:** manages their account and private scan records. |
| AI provider | Returns text answers to help-center questions; receives typed chat text only in the current system. |
| MySQL database | Stores demo scan metadata now; **Target:** stores account-owned records and audit metadata. |
| OCR service | **Target:** extracts visible packaging text from submitted images. |
| Administrator | **Target:** manages reference data and operational access; no admin interface exists now. |

### 2.2 Operating Environment

The application runs in a modern desktop or mobile browser. The backend is Java 21 with Spring Boot 3.5 and serves the web pages and JSON APIs from the same origin. Embedded H2 is the default local database; MySQL is optional. The AI help center calls the OpenAI Responses API from the backend using a server-side API key. The current server binds to `127.0.0.1` and is intended for local use.

### 2.3 Current Implementation Boundary

| Capability | Current repository | Target complete system |
|---|---|---|
| Front and optional back image selection | Browser file picker, drag and drop, or camera | Same, with server processing |
| Image validation | JPG/PNG, up to 10 MB per image | Server must repeat validation |
| Image processing | None; simulation only | OCR and field extraction |
| Medicine identification | Fictional sample or unknown result | Evidence-based candidate matching with uncertainty |
| Authenticity check | None | Only verified checks backed by an approved source; otherwise “not verified” |
| Scan history | The local database stores demo metadata when server is available | Account-scoped persistent history |
| Images | Current preview in browser IndexedDB | Defined retention and deletion policy |
| Chat | Text chat through backend to AI provider | Reliable, monitored text chat with clear failure states |
| Login and signup | Browser-only demonstration | Real authentication and account lifecycle |
| Reports | Charts and CSV based on demo records | Account-scoped reports from real records |

### 2.4 Constraints and Assumptions

1. A valid OpenAI API key and provider access are required for live AI chat. The key must remain on the server.
2. The default H2 database needs no separate server. Optional MySQL mode requires a running server and credentials.
3. Camera access depends on browser permission, hardware, and a secure context or localhost.
4. OCR can make mistakes because of glare, blur, occlusion, language, and packaging variations. Every extracted field must remain reviewable.
5. No output may imply that a medicine is genuine or safe unless a separately specified, validated authority supports that exact claim.

## 3 Use Case Model

### 3.1 Use Case Diagram

The diagram separates implemented prototype actions from planned actions. Dashed links indicate **Target** use cases.

```mermaid
flowchart LR
    Visitor[Visitor] --> UC1([View dashboard and guidance])
    Visitor --> UC2([Select or capture package photos])
    Visitor --> UC3([Run demo scan])
    Visitor --> UC4([View demo result and history])
    Visitor --> UC5([Filter history and export CSV])
    Visitor --> UC6([Ask AI help question])
    Visitor -.-> UC7([Create account and sign in])
    Visitor -.-> UC8([Run real OCR scan])
    Visitor -.-> UC9([Review and correct extracted fields])
    Visitor -.-> UC10([Save private scan])
    Visitor -.-> UC11([Delete account and data])
    UC6 --> AI[AI provider]
    UC3 --> DB[(local demo records)]
    UC4 --> DB
    UC8 -.-> OCR[OCR service]
    UC10 -.-> DB
```

### 3.2 Use Case Specifications

| ID | Use case | Primary actor | Preconditions | Main outcome | Status |
|---|---|---|---|---|---|
| UC-01 | Select front and optional back image | Visitor | Browser page loaded | Valid image previews appear | Implemented |
| UC-02 | Run demo scan | Visitor | Front image selected | Explicitly fictional result saved as demo metadata | Implemented |
| UC-03 | View, filter, and delete demo history | Visitor | Backend and MySQL available | Current records are listed; a selected record can be deleted | Implemented |
| UC-04 | Ask AI help question | Visitor | Backend running and valid API key | Plain-text answer or actionable error | Implemented, live provider unverified |
| UC-05 | Create account and sign in | Visitor | Registration enabled | Authenticated session is created | Target |
| UC-06 | Extract packaging text | Registered user | Valid image and OCR service available | Text observations with confidence/source | Target |
| UC-07 | Review and correct fields | Registered user | OCR result available | User-approved field values stored separately from raw OCR | Target |
| UC-08 | View reports | Registered user | Own scan records exist | Counts and export contain only own records | Target |
| UC-09 | Delete account and associated data | Registered user | Reauthenticated session | Account and associated data deleted under retention policy | Target |

**UC-02 alternate flows:** Invalid type, empty file, unreadable image, or file over 10 MB is rejected with a visible error. If browser storage is unavailable, the interface reports that the image preview or demo record may not persist.

**UC-04 alternate flows:** Missing key, unavailable backend, provider rejection, rate limit, timeout, or empty response produces an error. Failed questions remain in the input for retry; they are not added to conversation context.

**UC-06 alternate flows:** If text cannot be read with sufficient confidence, the system returns “unable to read” for the affected fields. It must not substitute fictional medicine details.

## 4 Functional Requirements

**Priority:** Must = necessary for the complete application; Should = important after the core workflow. **Status** is the state of this repository on 24 November 2026.

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-01 | The system shall accept one front JPG/PNG image and an optional back JPG/PNG image, each no larger than 10 MB. | Must | Browser implemented; server validation target |
| FR-02 | The system shall show a preview, allow replacement/removal, and release camera access when capture ends. | Must | Implemented in browser |
| FR-03 | The system shall block scan submission until a front image is present. | Must | Implemented |
| FR-04 | The system shall label every simulated result as demo data and state that it was not inferred from the image. | Must | Implemented |
| FR-05 | The system shall submit images to an OCR pipeline and return observed text with source image and confidence. | Must | Target |
| FR-06 | The system shall extract candidate name, strength, manufacturer, batch, manufacturing date, expiry date, and price only when supported by visible text. | Must | Target |
| FR-07 | The system shall permit the user to inspect and correct extracted fields before saving. | Must | Target |
| FR-08 | The system shall mark missing, unreadable, inconsistent, or expired date information without making a clinical or authenticity conclusion. | Must | Target |
| FR-09 | The system shall store scan records in the local database with a unique ID and creation date. | Must | Demo metadata implemented; real scan target |
| FR-10 | The system shall list, filter, open, and delete scan records. | Must | Demo records implemented |
| FR-11 | The system shall compute report summaries and export a CSV of the permitted records. | Should | Demo records implemented |
| FR-12 | The system shall send typed chat text to the backend and display a plain-text reply. | Must | Implemented; live provider unverified |
| FR-13 | The system shall display distinct chat errors for missing configuration, invalid credentials, rate limits, timeouts, and backend unavailability. | Must | Implemented |
| FR-14 | The system shall register users, store salted password hashes, authenticate sessions, and support logout and password reset. | Must | Target |
| FR-15 | The system shall restrict scan and report access to the owning authenticated user. | Must | Target |
| FR-16 | The system shall keep API keys and database credentials outside client code and versioned source. | Must | Implemented by environment configuration |
| FR-17 | The system shall provide clear deletion controls for scans, image data, and account data. | Must | Demo scan deletion and local image clearing implemented; account deletion target |

## 5 External Interface Requirements

### 5.1 User Interface

The web application has pages for welcome/login, signup, dashboard, new scan, result, history, medicine library, reports, settings, and AI help. Controls shall be keyboard accessible, display validation near the relevant action, and remain usable at common mobile widths. The result page shall visibly distinguish **observed**, **user-corrected**, **reference**, and **demo** data.

### 5.2 Current HTTP Interfaces

| Endpoint | Method | Purpose | Current behavior |
|---|---|---|---|
| `/api/chat/status` | GET | Chat configuration status | Reports whether a server key is configured; does not test provider access. |
| `/api/chat` | POST | Submit conversation | Returns `{ "reply": "..." }` or a structured error. |
| `/api/scans` | GET | List records | Returns up to 100 demo records from MySQL. |
| `/api/scans` | POST | Create record | Accepts validated demo metadata, creates server ID/date. |
| `/api/scans/{id}` | DELETE | Delete record | Returns 204 when removed, 404 when absent. |

There is no current image upload API, OCR API, real authentication API, or individual scan GET endpoint. The target API contracts must be defined before implementation. The browser must not send the OpenAI API key.

### 5.3 Database and Data Dictionary

The current `scans` table stores demo metadata only:

| Field | Type or meaning | Rule |
|---|---|---|
| `id` | UUID string | Primary key, generated by server. |
| `name`, `generic`, `strength`, `manufacturer` | Text | Demo values; not OCR observations. |
| `batch`, `expiry`, `mfg`, `mrp` | Text | Demo packaging values. |
| `date`, `created_at` | Date text and database timestamp | Server assigned. |
| `status`, `category` | Text | Controlled status; sample category. |
| `uploaded`, `demo` | Boolean flags | Indicate an image was selected and the record is fictional. |

The target schema shall add users, account ownership, scan images or references, OCR observations, field corrections, provenance, and deletion timestamps. Medical or personal data must not be placed in a shared, unscoped table.

### 5.4 Target Data Model

```mermaid
erDiagram
    USER ||--o{ SCAN : owns
    SCAN ||--o{ SCAN_IMAGE : contains
    SCAN ||--o{ OBSERVATION : produces
    SCAN ||--o{ FIELD_CORRECTION : accepts
    USER {
      uuid id PK
      string email UK
      string password_hash
      datetime created_at
    }
    SCAN {
      uuid id PK
      uuid user_id FK
      string status
      datetime created_at
      datetime deleted_at
    }
    SCAN_IMAGE {
      uuid id PK
      uuid scan_id FK
      string side
      string storage_reference
      datetime expires_at
    }
    OBSERVATION {
      uuid id PK
      uuid scan_id FK
      string field_name
      string observed_value
      decimal confidence
      string source_image_side
    }
    FIELD_CORRECTION {
      uuid id PK
      uuid scan_id FK
      string field_name
      string corrected_value
      datetime corrected_at
    }
```

## 6 Process Diagrams

### 6.1 Current Demo Scan Activity

```mermaid
flowchart TD
    A([Open scan page]) --> B[Select front image]
    B --> C{Valid JPG or PNG<br/>10 MB or less?}
    C -- No --> E[Show validation error]
    E --> B
    C -- Yes --> D[Optional back image]
    D --> F[Run demo analysis]
    F --> G[Create fictional demo metadata]
    G --> H{Java backend available?}
    H -- Yes --> I[Save demo record in the local database]
    H -- No --> J[Save browser demo record]
    I --> K[Show labelled demo result]
    J --> K
```

### 6.2 Target Real Scan Activity

```mermaid
flowchart TD
    A([Authenticated user]) --> B[Capture or upload package images]
    B --> C{Server validates type, size, and content}
    C -- Reject --> D[Explain error and allow retry]
    C -- Accept --> E[OCR extracts visible text]
    E --> F[Map text to candidate fields with confidence]
    F --> G{Field supported by image?}
    G -- No --> H[Mark unreadable or unavailable]
    G -- Yes --> I[Show observation and source]
    H --> J[User reviews and corrects]
    I --> J
    J --> K[Save account-owned record]
    K --> L[Show informational result and limitations]
```

### 6.3 Chat Sequence

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant Backend as Spring Boot
    participant Provider as AI provider
    User->>Browser: Type a question
    Browser->>Backend: POST /api/chat with bounded text context
    Backend->>Backend: Validate format and rate limits
    Backend->>Provider: Responses API request using server key
    alt Successful response
      Provider-->>Backend: Plain-text answer
      Backend-->>Browser: JSON reply
      Browser-->>User: Render as text
    else Missing key, provider error, or timeout
      Backend-->>Browser: Error status and safe message
      Browser-->>User: Show error and retain draft
    end
```

### 6.4 Current Component Architecture

```mermaid
flowchart LR
    Browser[Browser pages and JavaScript] -->|same origin HTTP| Server[Spring Boot server]
    Browser --> Local[(IndexedDB and localStorage)]
    Server -->|JDBC| DB[(MySQL demo scan records)]
    Server -->|text only and server key| AI[OpenAI Responses API]
```

## 7 Nonfunctional Requirements

| ID | Requirement | Verification method |
|---|---|---|
| NFR-01 | Server-side secrets shall never appear in served HTML, JavaScript, API responses, or logs. | Search built assets and inspect API responses/logs. |
| NFR-02 | Every API accepting user content shall validate type, size, and format on the server. | Boundary and malformed-input tests. |
| NFR-03 | The target system shall use HTTPS outside localhost and authenticated, authorized access to private records. | Deployment and access-control tests. |
| NFR-04 | AI and OCR failures shall leave the user with a clear retry path and shall never fabricate a scan result. | Failure-injection tests. |
| NFR-05 | The target system shall record the provenance and confidence of each extracted field. | Schema and result-page inspection. |
| NFR-06 | The user interface shall support keyboard navigation, visible focus, readable contrast, and status announcements. | Manual keyboard and screen-reader review. |
| NFR-07 | The target system shall define and implement image, chat, and account data retention and deletion periods before public use. | Privacy review and deletion tests. |
| NFR-08 | The target system shall have reproducible builds and automated tests for API contracts and critical user flows. | CI build and test report. |
| NFR-09 | The application shall never present an unsupported “genuine”, “safe”, or clinical recommendation as a verified outcome. | Content and result-state tests. |

Quantitative targets for response time, availability, OCR accuracy, and model accuracy require a chosen deployment environment and evaluated dataset. They are intentionally **not** invented in this draft. The team shall record those targets and test results before claiming production readiness.

## 8 Safety, Privacy, and Security

1. Display a persistent disclaimer that packaging analysis is informational and does not replace a pharmacist, clinician, or laboratory authentication.
2. Do not infer a medicine name, expiry date, or authenticity from a photo when the evidence is missing or unreadable.
3. Keep the AI key and database password on the server; never ask users to enter them into the chat box.
4. Treat image uploads and scan history as potentially sensitive. Define explicit consent, retention, deletion, and access rules before saving real images.
5. Separate fictional demo records from actual OCR observations in the schema and user interface.
6. Before exposing the service beyond localhost, implement authentication, authorization, TLS, rate limiting across users, and operational monitoring.

## 9 Acceptance Criteria and Traceability

| Scenario | Requirement IDs | Acceptance condition |
|---|---|---|
| Valid image selection | FR-01 to FR-03 | Front image previews; optional back image previews; submit enables only after valid front image. |
| Invalid image | FR-01 | Empty, unsupported, corrupt, or over-limit file is rejected with a useful message. |
| Demo transparency | FR-04, NFR-09 | Result visibly says it is fictional and not extracted from the uploaded image. |
| MySQL demo history | FR-09, FR-10 | Create, refresh, filter, open, and delete work across browser reloads while server is running. |
| AI help | FR-12, FR-13 | With valid key, a typed question receives plain text; each failure state shows a safe error and retains the draft. |
| Real OCR workflow | FR-05 to FR-08 | Test images produce sourced observations; unreadable fields stay unknown; user can correct before save. |
| Account isolation | FR-14, FR-15 | User A cannot list, open, change, or delete User B's records. |
| Data removal | FR-17, NFR-07 | Deleting a scan/account removes or expires all associated data according to the approved retention policy. |

## 10 Open Decisions Before Full Implementation

1. Confirm the final product name: MediSureAI or MediScanAI.
2. Select and evaluate an OCR engine and a representative labelled packaging-image dataset.
3. Define whether images are retained, where they are stored, and for how long.
4. Define a verified medicine reference source if product matching or authenticity checks are required. Without one, the result must remain “not verified”.
5. Choose the authentication and password-reset design, then add account-scoped database access.
6. Set measurable OCR accuracy, latency, accessibility, and deployment targets from actual testing.

## 11 Revision History

| Version | Date | Change |
|---|---|---|
| 1.0 draft | 24 November 2026 | Initial SRS based on repository inspection; separates implemented prototype behavior from target requirements. |
