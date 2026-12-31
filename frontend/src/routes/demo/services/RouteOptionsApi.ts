import { BusesApi, type SavedBus } from "@/routes/demo/services/BusesApi";
import {
  type CreatedSchool,
  SchoolsApi,
} from "@/routes/demo/services/SchoolsApi";

/** The schools and the buses that a company can choose for a student. */
export interface RouteOptions {
  schools: CreatedSchool[];
  buses: SavedBus[];
}

/** The school and the bus chosen for a student. */
export interface ChosenRoute {
  school: CreatedSchool;
  bus: SavedBus;
}

/** How asking for the options ended: the server sent both lists, or one of them failed for any reason. */
export type RouteOptionsResult =
  | { status: "loaded"; options: RouteOptions }
  | { status: "failed" };

/** Asks the server for what a company can choose for a student. */
export class RouteOptionsApi {
  /** Ask for the schools and the buses of the company with that id, at the same time, and return them in the server's order. */
  static async load(companyId: number): Promise<RouteOptionsResult> {
    const [schools, buses] = await Promise.all([
      SchoolsApi.listOfCompany(companyId),
      BusesApi.listNewest(companyId),
    ]);
    return schools.status === "loaded" && buses.status === "loaded"
      ? {
          status: "loaded",
          options: { schools: schools.items, buses: buses.buses },
        }
      : { status: "failed" };
  }
}
