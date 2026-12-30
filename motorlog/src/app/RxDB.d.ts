import { UserModel } from "@shared/models/user.model";
import { VehicleModel } from "@shared/models/vehicle.model";
import { RxDocument, RxDatabase, RxCollection } from "rxdb";

export type RxUserDocument = RxDocument<UserModel,{}>
export type RxUserCollection = RxCollection<UserModel,{}, {}>
export type RxVehicleCollection = RxCollection<VehicleModel,{}, {}>
export type RxMotorLogCollections = {user : RxUserCollection, vehicles: RxVehicleCollection}
export type RxMotorLogDataBase = RxDatabase<RxMotorLogCollections>
