import { ApiPaths } from "@/routes/demo/constants";
import { CreationRequest } from "@/routes/demo/services/CreationRequest";
import { type BusColor } from "@/shared/constants";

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

/** How saving a bus ended: it was saved, or it failed for any reason. */
export type BusSavingResult =
  | { status: "saved"; bus: SavedBus }
  | { status: "failed" };

/** Sends the requests about buses to the server. */
export class BusesApi {
  /** Save the bus in the company with that id and return how it ended, with the bus as the server saved it. Not reaching the server counts as a failure. */
  static async save(companyId: number, bus: BusData): Promise<BusSavingResult> {
    const result = await CreationRequest.send<SavedBus>(
      ApiPaths.busesOf(companyId),
      bus,
    );
    return result.status === "created"
      ? { status: "saved", bus: result.created }
      : { status: "failed" };
  }
}
