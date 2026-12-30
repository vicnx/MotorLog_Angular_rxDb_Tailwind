import { UserModel } from './user.model';
import { VehicleModel } from './vehicle.model';

export interface MotorLogBackup {
	user: UserModel[];
	vehicles: VehicleModel[];
}
