import { randomUUID } from "node:crypto";
import { z } from "zod";
import { InfraiClient } from "./infrai-client.ts";

export const resetRequest = z.object({
  email: z.string().email(),
  shipment_id: z.string().min(1),
  event_type: z.enum(["delivery_exception", "lost", "damaged"]),
  proof_of_delivery_file: z.string().min(1)
});

type ResetInput = z.infer<typeof resetRequest>;

export async function resetShipmentAccess(input: ResetInput, client: InfraiClient) {
  const request = resetRequest.parse(input);
  const idempotency_key = `shipment-${request.shipment_id}-${randomUUID()}`;
  await client.post("/auth/password/reset_request", {
    email: request.email
  });
  const message = await client.post<{ message_id: string }>("/email/send", {
    to: request.email,
    subject: `Reset access for shipment ${request.shipment_id}`,
    body: `Your access reset was requested for ${request.event_type}. Shipment record: ${request.shipment_id}. Proof file: ${request.proof_of_delivery_file}. Request: ${idempotency_key}`
  });
  return { shipment_id: request.shipment_id, reset_requested: true, message_id: message.message_id };
}

async function main() {
  const key = process.env.INFRAI_API_KEY;
  if (!key) throw new Error("Set INFRAI_API_KEY before running the example");
  const email = process.env.INFRAI_DEMO_EMAIL;
  if (!email) throw new Error("Set INFRAI_DEMO_EMAIL before running the example");
  const result = await resetShipmentAccess({
    email,
    shipment_id: "SHP-2048",
    event_type: "delivery_exception",
    proof_of_delivery_file: "pod-SHP-2048.pdf"
  }, new InfraiClient(key));
  console.log(JSON.stringify(result, null, 2));
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((error) => { console.error(error.message); process.exitCode = 1; });
