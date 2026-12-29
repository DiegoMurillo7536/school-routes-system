import { ApiPaths } from "@/routes/demo/constants";
import { CreationRequest } from "@/routes/demo/services/CreationRequest";
import { ListRequest } from "@/routes/demo/services/ListRequest";
import {
  type BusColor,
  type UniqueBusField,
  UniqueBusFields,
} from "@/shared/constants";

/** The monitor of a bus, in the shape the server expects. */
interface MonitorData {
  name: string;
  document: string;
  phone: string;
}

/** The conductor of a bus, in the shape the server expects. */
interface ConductorData extends MonitorData {
  license_number: string;
}

/** What the visitor enters to register a bus, in the shape the server expects. */
export interface BusData {
  plate: string;
  model: string;
  color: BusColor;
  conductor: ConductorData;
  monitor: MonitorData;
}

/** A bus saved on the server, which only sends back the names of its conductor and its monitor. */
export interface SavedBus {
  id: number;
  plate: string;
  model: string;
  color: BusColor;
  conductor: { name: string };
  monitor: { name: string };
}

/** How asking for the buses of a company ended: the server sent them, or it failed for any reason. */
export type BusListResult =
  | { status: "loaded"; buses: SavedBus[] }
  | { status: "failed" };

/** How saving a bus ends when it is not saved: the value of a field belongs to another bus, or it failed for any other reason. */
type BusSavingFailure =
  | { status: "fieldTaken"; field: UniqueBusField }
  | { status: "failed" };

/** How saving a bus ended: it was saved, or it was not. */
export type BusSavingResult =
  | { status: "saved"; bus: SavedBus }
  | BusSavingFailure;

/** Sends the requests about buses to the server. */
export class BusesApi {
  /** Ask for the newest buses of the company with that id and return them in the server's order. Not reaching the server counts as a failure. */
  static async listNewest(companyId: number): Promise<BusListResult> {
    const result = await ListRequest.send<SavedBus>(
      ApiPaths.busesOf(companyId),
    );
    return result.status === "loaded"
      ? { status: "loaded", buses: result.items }
      : result;
  }

  /** Save the bus in the company with that id and return how it ended, with the bus as the server saved it. Not reaching the server counts as a failure. */
  static async save(companyId: number, bus: BusData): Promise<BusSavingResult> {
    const result = await CreationRequest.sendWithConflict<
      SavedBus,
      BusSavingFailure
    >(
      ApiPaths.busesOf(companyId),
      bus,
      BusesApi.readTakenField,
    );
    return result.status === "created"
      ? { status: "saved", bus: result.created }
      : result;
  }

  /** Return which field the server blames for the conflict. A field that the page does not know counts as a failure. */
  private static async readTakenField(
    this: void,
    response: Response,
  ): Promise<BusSavingFailure> {
    const { detail } = (await response.json()) as {
      detail?: { field?: string };
    };
    const field = UniqueBusFields.ALL.find((name) => name === detail?.field);
    return field ? { status: "fieldTaken", field } : { status: "failed" };
  }
}
