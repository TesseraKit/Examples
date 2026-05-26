# Person Example

A full-stack **person management** application built with TesseraKit.

## Project structure

```
person/
├── server/     # TesseraKit REST + RPC API  ← you are here
└── client/     # Frontend — coming soon
```

## What it demonstrates

- Defining an entity schema with `createEntitySchema` and `createCrudSchemas`
- Wiring a custom in-memory service with `defineService`
- Exposing a full CRUD API (REST + Effect RPC) through `createApplication`
- Auto-generated OpenAPI spec and health endpoint

## Getting started

### Server

```bash
cd server
bun install
bun dev
```

The API starts on `http://localhost:3000`.

| Route | Description |
|---|---|
| `GET  /persons` | List all persons (paginated) |
| `GET  /persons/:id` | Fetch a person by ID |
| `POST /persons` | Create a person |
| `PATCH /persons/:id` | Update a person |
| `DELETE /persons/:id` | Delete a person |
| `POST /rpc/persons` | Effect RPC endpoint |
| `GET  /openapi.json` | OpenAPI specification |
| `GET  /health` | Health check |

### Client

> **Coming soon.** The client will be a web application that consumes the server API above.
