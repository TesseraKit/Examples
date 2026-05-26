import {
  EntityConflictError,
  EntityNotFoundError,
} from "@tesserakit/core/errors";
import { defineService } from "@tesserakit/server/service";
import type { Person } from "./person.schema";

const store = new Map<string, Person>();

export const personService = defineService<Person>("Person", {
  findMany: ({ pagination }) => {
    const all = Array.from(store.values());
    const limit = pagination?.limit ?? 20;
    const offset = pagination?.offset ?? 0;
    const page = all.slice(offset, offset + limit);
    return {
      data: page,
      meta: {
        total: all.length,
        limit,
        offset,
        hasMore: offset + limit < all.length,
        totalPages: Math.ceil(all.length / limit),
        currentPage: Math.floor(offset / limit) + 1,
      },
    };
  },

  findById: (id) => store.get(id) ?? null,

  create: async (input, meta) => {
    const duplicate = Array.from(store.values()).find(
      (p) => p.email === input.email,
    );
    if (duplicate) {
      throw new EntityConflictError({
        entity: "Person",
        field: "email",
        value: input.email,
      });
    }
    const person: Person = { ...input, ...meta };
    store.set(person.id, person);
    return person;
  },

  update: async (id, data, meta) => {
    const existing = store.get(id);
    if (!existing) throw new EntityNotFoundError({ entity: "Person", id });
    const updated: Person = {
      ...existing,
      ...(data as Partial<Person>),
      id,
      ...meta,
    };
    store.set(id, updated);
    return updated;
  },

  delete: async (id) => {
    if (!store.has(id)) throw new EntityNotFoundError({ entity: "Person", id });
    store.delete(id);
  },
});
