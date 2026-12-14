# Chat Protocol Specification

**Status:** Proposed v1. The direct-chat milestone implements text messaging first. Group conversations reuse the same protocol with membership-based authorization. See the [database design](DATABASE_DESIGN.md) and [roadmap](../README.md#roadmap).

## Connection and message format

- Upgrade `GET /ws/v1` on the Go Gateway. Use `wss://` outside local development. Validate the browser's `Origin` against the configured frontend origin and validate the session before upgrading. For the direct-chat milestone, issue server-controlled test sessions only in local development.
- Associate one socket with one server-authenticated user. Close it when the session expires or is revoked. Check conversation membership on every send, subscription, history request, and live delivery.
- Each WebSocket text message contains one UTF-8 JSON object. Client commands have `type`, `request_id` (UUID), and `data`. Replies echo `request_id`. Unsolicited events omit it. Compare message sequence strings numerically. Timestamps use RFC 3339 in UTC.
- Set bounded message and write-queue sizes. The text limit will be shared by the service and PostgreSQL. Close slow sockets whose outbound queue fills so they can reconnect and recover. Use WebSocket Ping/Pong for liveness and reconnect with capped exponential backoff and jitter. [RFC 6455](https://www.rfc-editor.org/rfc/rfc6455)

## Commands and events

| Direction | Type | Data | Contract |
| --- | --- | --- | --- |
| Client → Gateway | `conversation.subscribe` | `conversation_id` | Register for live events after authorizing membership. Idempotent per socket and conversation. |
| Gateway → Client | `conversation.subscribed` | `conversation_id` | Ack after registration. Start history synchronization after this response. |
| Client → Gateway | `conversation.unsubscribe` | `conversation_id` | Remove the subscription. Safe to repeat. |
| Gateway → Client | `conversation.unsubscribed` | `conversation_id` | Ack after removal. |
| Client → Gateway | `message.send` | `conversation_id`, `client_message_id`, `body` | Validate membership and a nonblank body before writing. A subscription is optional for sending. |
| Gateway → Client | `message.ack` | Message record | Sent to the originating socket after commit. The same send ID and body return the original record on retry. |
| Gateway → Client | `message.created` | Message record | Fan out newly committed messages to authorized subscribers, including the sender's other sockets. A retry does not create a second event at the source. Deduplicate by message key. |
| Gateway → Client | `error` | `code`, `retryable` | Command failure. Echo the request ID when it can be decoded. |

A v1 text message record contains `conversation_id`, `seq`, `sender_id`, `client_message_id`, `body`, and `created_at`. The client generates a fresh request ID for each attempt and reuses the original client message ID when retrying that logical send.

```json
{
  "type": "message.send",
  "request_id": "d8585342-07c2-4190-83e8-5401243bb189",
  "data": {
    "conversation_id": "d4df0dd4-b032-4ef1-988b-070dcb78cc2a",
    "client_message_id": "79c9211c-2097-4f4c-8cbc-0112ef471616",
    "body": "Hello!"
  }
}
```

```json
{
  "type": "message.ack",
  "request_id": "d8585342-07c2-4190-83e8-5401243bb189",
  "data": {
    "conversation_id": "d4df0dd4-b032-4ef1-988b-070dcb78cc2a",
    "seq": "42",
    "sender_id": "ae0fa64f-237f-4a91-920e-39e02d08ea25",
    "client_message_id": "79c9211c-2097-4f4c-8cbc-0112ef471616",
    "body": "Hello!",
    "created_at": "2026-12-14T14:00:00Z"
  }
}
```

| Error code | Retryable | Meaning |
| --- | --- | --- |
| `invalid_request` | No | Invalid JSON, fields, command, or size. |
| `conversation_unavailable` | No | Conversation missing or access denied. Use the same response for both. |
| `message_id_conflict` | No | The send ID was already used with different content. |
| `temporarily_unavailable` | Yes | Retry with backoff and the original client message ID. |

Use close code `1008` for policy violations, `1009` for oversized messages, and `1011` for an unexpected server failure. On authentication failure, refresh or re-establish the session before attempting to reconnect.

## HTTP history and reconnection

Use regular authenticated HTTP for conversation listing and creation, history, account operations, and image upload/download authorization. The history route required by the WebSocket protocol is `GET /api/v1/conversations/{id}/messages`.

| Parameters | Behavior |
| --- | --- |
| No cursor | Fetch the newest page. Return items in descending sequence order. |
| `before_seq` | Return older items with sequence less than this cursor, in descending order. |
| `after_seq` | Return newer items with sequence greater than this cursor, in ascending order. |

Accept at most one cursor and a positive `limit` with a bounded server maximum. Return `items`, `has_more`, and `next_cursor` (the last returned sequence when another page exists, otherwise null). Use the same message record shape as the WebSocket API. Return `401` for an invalid session and `404` for a missing or unauthorized conversation.

1. Connect again and subscribe to each active conversation. Buffer incoming events as soon as they arrive.
2. For each confirmed subscription, fetch history after the client's last contiguous applied sequence. If the client has no local history, load the newest page and use its highest sequence as the live synchronization baseline. An empty history starts at zero.
3. Merge history, acks, and live events by `(conversation_id, seq)`. Advance the synchronization cursor only across sequences that have been applied. Run catch-up on gaps, on reconnect, and when the app returns to the foreground.
4. After a transport failure, retry outstanding sends using their original `client_message_id` and content.

## Additions by milestone

- **Images.** Upload bytes to private MinIO over HTTPS. Extend the message data with a type and attachment references when enabling the image milestone. The Gateway sends the resulting metadata and message event.
- **Accounts.** Switch from local test sessions to server-validated account sessions while preserving the identity boundary.
- **In-app notifications.** Add a user-scoped inbox update across open sockets for new messages and read-state changes. Persist the per-member read cursor. Initialize unread state on page load and reconcile it after reconnect.
- **Kubernetes.** Route committed message events across Gateway instances. Message acks still mean the database committed the send. Clients can receive duplicate or off-order live events and recover using history.
