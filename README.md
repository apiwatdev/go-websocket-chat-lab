# Go WebSocket Chat Lab

> Work in progress. The Go health endpoint and Next.js starter page are runnable. Chat implementation follows the roadmap below.

I'm building a web chat app to see what happens between clicking **Send** in one tab and watching the message appear in another. The browser uses its native WebSocket API, and the Go service owns the chat protocol.

## Goals

- Build a web chat app with direct and group conversations, persistent message history, image sharing, user accounts, and in-app notifications.
- Deploy the app to Kubernetes and verify that users connected to different WebSocket Gateway pods can exchange messages and recover missed messages after reconnecting during a rollout.

## Roadmap

| Order | Milestone | Done when |
| --- | --- | --- |
| 1 | Direct chat | Two test users can send text messages in real time and load their conversation history after reopening the app. Reconnecting recovers missed messages, and retrying a send creates one message. |
| 2 | Group chat | Test users can create a group and exchange messages. Only members can read or send messages in the group. |
| 3 | Image sharing | Users can send and open images in a conversation. Images are stored in private MinIO storage and access follows conversation permissions. |
| 4 | User accounts | Users can sign up and sign in. The server uses the signed-in account to enforce conversation access. |
| 5 | In-app notifications | The web app shows unread conversations when a message arrives in another chat. Unread status is restored when the app reopens. |
| 6 | Kubernetes deployment | The app runs on Kubernetes with multiple Gateway pods. Users on different pods can exchange messages and recover missed messages after reconnecting during a rollout. |

## What I'm trying

- [ ] **Connect:** Open a WebSocket and inspect the HTTP upgrade in DevTools.
- [ ] **Echo:** Send a message to Go and display the reply in the same tab.
- [ ] **Broadcast:** Open two tabs and check that each gets exactly one copy, including the sender.
- [ ] **Disconnect:** Close one tab and check that the other still works.

## Tech Stack

| Layer | Stack |
| --- | --- |
| Frontend | Next.js App Router, React, browser WebSocket API |
| Backend and Gateway | Go, `net/http`, and planned `coder/websocket` integration |
| Data | PostgreSQL for chat and account data |
| Media | Private MinIO object storage for images |
| Deployment | Kubernetes for the web app and multiple Gateway pods |

## Local development

Run each service from the repository root in a separate terminal:

```sh
cd backend
go run .
```

```sh
cd frontend
npm ci
npm run dev
```

The Next.js page runs on port 3000 and the Go health endpoint is `GET /healthz` on port 8080.

## Documentation

- [Database design](docs/DATABASE_DESIGN.md)
- [WebSocket protocol specification](docs/spec.md)
- [UI UX Pro Max design skill](.agents/skills/ui-ux-pro-max/SKILL.md)
