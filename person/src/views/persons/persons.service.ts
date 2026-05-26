/**
 * @module views/persons/persons.service
 * @description Server-side service for the Persons view.
 *
 * Uses Effect RPC client to fetch data from the API — the same transport
 * a real frontend service would use — demonstrating end-to-end RPC usage.
 */

import { Rpc, RpcGroup, RpcClient, RpcSerialization } from "@effect/rpc";
import { FetchHttpClient } from "@effect/platform";
import { Effect, Layer, Schema as S } from "effect";
import {
  createEntityViewDescriptor,
  type EntityViewDescriptor,
} from "@tesserakit/core/schema";
import { PersonSchema, PersonCrud, type Person } from "../../server/person.schema";

// ---------------------------------------------------------------------------
// RPC setup
// ---------------------------------------------------------------------------

const port = process.env["PORT"] ?? "3000";
const RPC_URL = `http://localhost:${port}/api/rpc/persons`;

/**
 * Typed procedure definitions for the RPC client.
 * Created directly here (instead of going through createCrudProcedures) so
 * that TypeScript can infer the payload / success generic arguments.
 */
const FindMany = Rpc.make("Person.FindMany")
  .setPayload(PersonCrud.FindManyInput as S.Struct<S.Struct.Fields>)
  .setSuccess(PersonCrud.PaginatedResponse as S.Struct<S.Struct.Fields>);

const PersonGroup = RpcGroup.make(FindMany);

const rpcLayer = RpcClient.layerProtocolHttp({ url: RPC_URL }).pipe(
  Layer.provide(Layer.mergeAll(RpcSerialization.layerJson, FetchHttpClient.layer)),
);

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

/** Returns the view descriptor for the Person entity (synchronous). */
export const getDescriptor = (): EntityViewDescriptor =>
  createEntityViewDescriptor(PersonSchema);

/** Fetches all persons via Effect RPC. */
export const listPersons = async (): Promise<Person[]> => {
  const result = await Effect.runPromise(
    Effect.scoped(
      Effect.gen(function* () {
        const client = yield* RpcClient.make(PersonGroup);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return yield* (client["Person.FindMany"] as any)({
          pagination: { limit: 100, offset: 0 },
        });
      }),
    ).pipe(Effect.provide(rpcLayer)),
  );

  return [...(result.data as Person[])];
};
