import Dexie, { type Table } from "dexie";
import type { Entry, Ledger } from "@/types";

export type LocalUser = {
  id: string;
  username: string;
  password_salt: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
};

class TallyDB extends Dexie {
  users!: Table<LocalUser, string>;
  ledgers!: Table<Ledger, string>;
  entries!: Table<Entry, string>;

  constructor() {
    super("tally-local-db");
    this.version(1).stores({
      users: "id, username",
      ledgers: "id, user_id, updated_at",
      entries: "id, ledger_id, user_id, person_name, name_initial, updated_at",
    });
  }
}

let db: TallyDB | null = null;

export function getLocalDb() {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB 仅可在浏览器使用");
  }
  if (!db) db = new TallyDB();
  return db;
}
