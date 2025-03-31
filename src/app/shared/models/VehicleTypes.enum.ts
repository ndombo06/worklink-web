export enum VehicleTypes {
    SUV="SUV",
    PICKUP="PICKUP",
    HATCHBACK="HATCHBACK",
    MPV="MPV",
    SPECIAL="SPECIAL"
}

export class VehicleTypesUtil{
    static getValues(): string[] {
        return Object.keys(VehicleTypes).filter(key=>isNaN(Number(key)))
    }
}