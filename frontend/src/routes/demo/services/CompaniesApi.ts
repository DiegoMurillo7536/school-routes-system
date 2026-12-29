import { ApiPaths } from "@/routes/demo/constants";
import {
  type CreationFailure,
  CreationRequest,
} from "@/routes/demo/services/CreationRequest";
import { ListRequest } from "@/routes/demo/services/ListRequest";

/** What the visitor enters to register a company, in the shape the server expects. */
export interface CompanyRegistration {
  name: string;
  address: string;
  administrator: { name: string; role: string };
  /** Present only to ask the server to also save an invented bus for the company. */
  with_bus?: true;
}

/** A company saved on the server, as the server identifies it. */
export interface RegisteredCompany {
  id: number;
  name: string;
}

/** A registered company with its address. */
export interface LocatedCompany extends RegisteredCompany {
  address: string;
}

/** A registered company with the details that tell it apart in the list of companies. */
export interface ListedCompany extends LocatedCompany {
  /** When the company was registered, in ISO 8601 with its time zone. */
  created_at: string;
  administrator: { name: string; role: string };
}

/** How asking for the companies ended: the server sent them, or it failed for any reason. */
export type CompanyListResult =
  | { status: "loaded"; companies: ListedCompany[] }
  | { status: "failed" };

/** How a registration ended: the company was created, its name belongs to another company, or it failed for any other reason. */
export type RegistrationResult =
  | { status: "created"; company: RegisteredCompany }
  | CreationFailure;

/** Sends the requests about companies to the server. */
export class CompaniesApi {
  /** Ask for the newest companies, or for the newest ones with buses, and return them in the server's order. Not reaching the server counts as a failure. */
  static async listNewest(onlyWithBuses: boolean): Promise<CompanyListResult> {
    const result = await ListRequest.send<ListedCompany>(
      onlyWithBuses ? ApiPaths.COMPANIES_WITH_BUSES : ApiPaths.COMPANIES,
    );
    return result.status === "loaded"
      ? { status: "loaded", companies: result.items }
      : result;
  }

  /** Register the company and return how it ended, with the company as the server saved it if it was created. Not reaching the server counts as a failure. */
  static async register(
    registration: CompanyRegistration,
  ): Promise<RegistrationResult> {
    const result = await CreationRequest.send<RegisteredCompany>(
      ApiPaths.COMPANIES,
      registration,
    );
    return result.status === "created"
      ? { status: "created", company: result.created }
      : result;
  }
}
