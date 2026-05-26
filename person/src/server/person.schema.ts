import { Schema as S } from "effect";
import { createEntitySchema, createCrudSchemas } from "@tesserakit/core/schema";

export const PersonSchema = createEntitySchema(
  "Person",
  {
    firstName: S.NonEmptyString,
    lastName: S.NonEmptyString,
    email: S.NonEmptyString,
    age: S.optional(S.Number),

    // Uncomment to see how this field appears in the
    // frontend automatically after adding it to the schema.
    // phone: S.optional(S.NonEmptyString),
  },
  { description: "A person entity" },
);

export type Person = S.Schema.Type<typeof PersonSchema>;

export const PersonCrud = createCrudSchemas(PersonSchema, "Person");
export type PersonCrudType = typeof PersonCrud;
