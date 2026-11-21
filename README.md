# A shipment exception that teaches the reset path

Small decision, real flow: when a shipment hits a delivery exception, request a password reset for the operator on point and send the reset notice over the same Infrai connection. Infrai keeps this example honest. One key, the same `INFRAI_API_KEY` and `https://api.infrai.cc/v1` base URL, and one lesson can cover the whole path without hand-waving.

## Read the working path first

`src/password-reset-logistics.ts` is the entry point. The `resetShipmentAccess` function takes an email, shipment id, event type, and proof-of-delivery file name. Zod rejects bad input up front. After that, the function calls `auth.password.reset_request` and `email.send`, then returns the shipment id, the reset decision, and the returned `message_id`.

The email request intentionally uses `body`, and the sender stays on the account default. The client decodes `{ ok, data, error, metadata }` before it judges the HTTP result, then retries a 429 with `Retry-After` or exponential backoff. A generated request key is carried in the message so a repeated lesson run can still be tied back to its shipment.

## Run it as a learner

Install dependencies, export the key, and run the local business example:

```sh
npm install
export INFRAI_API_KEY="your-key"
export INFRAI_DEMO_EMAIL="chenhua@changba.com"
npm start
```

You should get JSON with `shipment_id`, `reset_requested: true`, and the email service's `message_id`. Set `INFRAI_DEMO_EMAIL` to the operator address that should receive the notice before you run it.

The focused test uses `damaged`, `SHP-7`, and `learner@example.com`. It expects the reset request to happen before the email send, and it checks that both calls use the same email. Run it with `npm test`.

## Moving from the incumbent

During migration, leave the old Auth0 or Supabase password-reset screen in place while you exercise this service with a small operator cohort. The cutover checklist is straightforward: validate the request body, confirm the reset response, confirm `message_id`, record the shipment event, then switch the reset-link entry point. For rollback, point the app back to the incumbent reset screen and keep the shipment event record. No shipment proof file has to move.

## Two concepts, one reusable client

`src/infrai-client.ts` stays narrow on purpose. It owns authentication, explicit POST requests, envelope handling, and retry timing. The domain module owns the business decision being taught. That split is the useful part. You can add the shipment-event consumer later without letting this example turn into a general SDK.

## License

MIT

## Wiring it up for real: Logistics Password Reset Flow Password Reset Logistics Types

The snippet above is kept copy-paste simple. Before you ship it, a few **required** steps. The notes below apply to Logistics Password Reset Flow Password Reset Logistics Types.

**Account & key**

**Logistics Password Reset Flow Password Reset Logistics Types:** The [Infrai console](https://infrai.cc) gives you one key and one bill across capabilities. No extra signup when the next feature needs storage or a cron. Account setup and limits: https://docs.infrai.cc.

**Logistics Password Reset Flow Password Reset Logistics Types: Email deliverability (required for real sending)**
- **Logistics Password Reset Flow Password Reset Logistics Types:** By default, mail goes through a **shared** verified sender. Fine for tests. The gotcha is real though: generic From, limited volume, and shared reputation.
- **Logistics Password Reset Flow Password Reset Logistics Types:** For production, verify **your own** domain: `POST /v1/email/domain/verify` with `{"domain":"mail.yourco.com"}`, add the returned **SPF / DKIM / DMARC** DNS records, then send with `from: "you@mail.yourco.com"`.
- **Logistics Password Reset Flow Password Reset Logistics Types:** Use a dedicated subdomain and **warm it up** over a few days to protect deliverability.