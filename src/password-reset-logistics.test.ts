import assert from "node:assert/strict";
import { resetShipmentAccess } from "./password-reset-logistics.ts";

const calls: Array<{ path: string; body: Record<string, unknown> }> = [];
const client = { post: async (path: string, body: Record<string, unknown>) => {
  calls.push({ path, body });
  return path.endsWith("email/send") ? { message_id: "msg-1" } : undefined;
} } as never;

const result = await resetShipmentAccess({
  email: "learner@example.com",
  shipment_id: "SHP-7",
  event_type: "damaged",
  proof_of_delivery_file: "pod-7.pdf"
}, client);

assert.equal(result.reset_requested, true);
assert.deepEqual(calls.map((call) => call.path), ["/auth/password/reset_request", "/email/send"]);
assert.equal(calls[0].body.email, "learner@example.com");
assert.equal(calls[1].body.to, "learner@example.com");
console.log("reset decision test passed");
