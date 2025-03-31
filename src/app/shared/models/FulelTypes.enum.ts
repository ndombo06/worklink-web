export enum FuelType {
    PETROL="PETROL",
    PHYBRID="PHYBRID",
    DIESEL="DIESEL",
    DHYBRID="DHYBRID",
    ELECTRIC="ELECTRIC",
    HYDROGEN="HYDROGEN",

}

export class FuelTypesUtil{
    static getValues(): string[] {
        return Object.keys(FuelType).filter(key=>isNaN(Number(key)))
    }
}