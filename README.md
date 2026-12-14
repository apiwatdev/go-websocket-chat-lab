# Go WebSocket Chat Lab

> Work in progress. This repo is a roadmap, not a runnable app yet.

I'm building a small chat app with Go and React to see what happens between clicking **Send** in one tab and watching the message appear in another. The point is to learn the WebSocket connection itself, so I'm using the browser's native API rather than a chat framework.

## What I'm trying

- [ ] **Connect:** Open a WebSocket and inspect the HTTP upgrade in DevTools.
- [ ] **Echo:** Send a message to Go and display the reply in the same tab.
- [ ] **Broadcast:** Open two tabs and check that each gets exactly one copy, including the sender.
- [ ] **Disconnect:** Close one tab and check that the other still works.

## Planned stack

Go with `net/http` and `coder/websocket` on the server, React and Vite in the browser. I plan to try the UI UX Pro Max AI skill for the mock interface, then wire up WebSockets by hand.

First version: one room, localhost only. No logins, database, or message history.
