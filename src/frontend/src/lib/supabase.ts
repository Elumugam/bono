/**
 * canister-client.ts shim — re-exported for legacy import compatibility.
 *
 * All data is stored in and retrieved from the Motoko canister via backend.ts.
 * New code should import createActor directly from "@/backend".
 */

export { createActor as canisterClient } from "../backend";
