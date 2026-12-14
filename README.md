# WebSocket Chat Lab

A small learning project for understanding how WebSockets connect a React frontend to a Go server. This repository currently contains only the project brief; the application is not implemented yet.

## Planned stack

- Frontend: React and Vite, using the browser's native WebSocket API
- Backend: Go with `net/http` and `github.com/coder/websocket`
- UI design: UI UX Pro Max can help draft the interface with mock data; the WebSocket integration is implemented by hand as part of the exercise.

## Milestones

1. **Connect:** Serve a `/ws` endpoint and inspect the HTTP upgrade in browser DevTools.
2. **Echo:** Send text from one tab and display the server's reply.
3. **Broadcast:** Send each message to all connected tabs, including the sender. Render messages only when they arrive from the server so the sender sees each message once.
4. **Disconnect:** Close one tab and verify the other can still send and receive messages.

**Done when:** Two local browser tabs can exchange messages without refreshing. Each message appears exactly once per connected tab.

## Scope

One room, local development only. No login, database, message history, or deployment in the first version.
