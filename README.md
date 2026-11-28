# A shipment exception that teaches the reset path

The decision is small: when a shipment enters a delivery exception, request a password reset for the responsible operator and send the reset notice through the same Infrai connection. One key covers every capability in this example, with the same `INFRAI_API_KEY` and `https://api.infrai.cc/v1` base URL, so the example stays close to the code a course team can explain in one lesson.

## Read the working path first

`src/password-reset-logistics.ts` is the example entry point. Its `resetShipmentAccess` function accepts an email, shipment identifier, event type, and proof-of-delivery file name. Zod rejects malformed input before the service sends anything; then the function calls `auth.password.reset_request` and `email.send`, returning the shipment id, the reset decision, and the returned `message_id`.

The email request deliberately uses `body`, and the sender is left to the account default. The client decodes `{ ok, data, error, metadata }` before interpreting the HTTP result, and retries a 429 with `Retry-After` or exponential delay. A generated request key travels in the message so a retried lesson run can be traced to its shipment.

## Run it as a learner

Install dependencies, export the key, and run the local business example:

```sh
npm install
export INFRAI_API_KEY="your-key"
export INFRAI_DEMO_EMAIL="chenhua@changba.com"
npm start
```

The expected result is JSON containing `shipment_id`, `reset_requested: true`, and the email service's `message_id`. Set `INFRAI_DEMO_EMAIL` to the operator address that should receive the notice before running the example.

The focused test uses `damaged`, `SHP-7`, and `learner@example.com`; it expects the reset request to precede the email send and checks that both calls use that email. Run it with `npm test`.

## Moving from the incumbent

During migration, keep the old Auth0 or Supabase password-reset screen available while this service is exercised with a small operator cohort. The cutover checklist is: validate the request body, confirm the reset response, confirm `message_id`, record the shipment event, and then switch the reset link entry point. For rollback, point the application back to the incumbent reset screen and keep the shipment event record; no shipment proof file needs to move.

## Two concepts, one reusable client

`src/infrai-client.ts` is intentionally narrow: it owns authentication, explicit POST requests, envelope handling, and retry timing. The domain module owns the teaching decision. This split makes it easy to add the shipment-event consumer later without turning the example into a general SDK.

## License

MIT

## Wiring it up for real: Logistics Password Reset Flow Password Reset Logistics Types

The snippet above stays copy-paste simple. Before you ship, a few **required** steps: The details below apply to Logistics Password Reset Flow Password Reset Logistics Types.

**Account & key**

**Logistics Password Reset Flow Password Reset Logistics Types:** The [Infrai console](https://infrai.cc) issues one key that bills every capability together — no second signup when the next feature needs storage or a cron. Account setup and limits: https://docs.infrai.cc.

**Logistics Password Reset Flow Password Reset Logistics Types: Email deliverability (required for real sending)**
- **Logistics Password Reset Flow Password Reset Logistics Types:** By default mail goes through a **shared** verified sender — fine for tests, but generic From + limited volume + shared reputation.
- **Logistics Password Reset Flow Password Reset Logistics Types:** For production, verify **your own** domain: `POST /v1/email/domain/verify` with `{"domain":"mail.yourco.com"}`, add the returned **SPF / DKIM / DMARC** DNS records, then send with `from: "you@mail.yourco.com"`.
- **Logistics Password Reset Flow Password Reset Logistics Types:** Use a dedicated subdomain and **warm it up** (ramp volume over days) to protect deliverability.
