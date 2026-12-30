import { Injectable } from '@angular/core';
import { USER_SCHEMA, UserModel } from '@shared/models/user.model';
import { addRxPlugin, createRxDatabase, RxJsonSchema } from 'rxdb';
import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { RxMotorLogDataBase } from 'src/app/RxDB';
import { RxDBJsonDumpPlugin } from 'rxdb/plugins/json-dump';
import { RxDBDevModePlugin } from 'rxdb/plugins/dev-mode';
import { VEHICLE_SCHEMA, VehicleModel } from '@shared/models/vehicle.model';
import { RxDBQueryBuilderPlugin } from 'rxdb/plugins/query-builder';
import { RxDBUpdatePlugin } from 'rxdb/plugins/update';

addRxPlugin(RxDBJsonDumpPlugin);
addRxPlugin(RxDBDevModePlugin);
addRxPlugin(RxDBQueryBuilderPlugin);
addRxPlugin(RxDBUpdatePlugin);

async function createDatabase(): Promise<RxMotorLogDataBase> {
  const db = await createRxDatabase<RxMotorLogDataBase['collections']>({
    name: 'motorlog-db',
    storage: getRxStorageDexie(),
  });

  await db.addCollections({
    user: { schema: USER_SCHEMA as unknown as RxJsonSchema<UserModel> },
    vehicles: { schema: VEHICLE_SCHEMA as unknown as RxJsonSchema<VehicleModel> },
  });

  return db;
}

let initState: Promise<void> | undefined;
let DB_INSTANCE: RxMotorLogDataBase;

export async function initDatabase() {
  if (!initState) {
    initState = createDatabase().then((db) => {
      DB_INSTANCE = db;
    });
  }
  await initState;
}

@Injectable({ providedIn: 'root' })
export class DBService {
  get db(): RxMotorLogDataBase {
    return DB_INSTANCE;
  }
}
