import { ApiPaths, HttpStatus } from "./constants";

/** What the visitor enters to register a company, in the shape the server expects. */
export interface CompanyRegistration {
  name: string;
  address: string;
  administrator: { name: string; role: string };
}

/** A company saved on the server, as the server identifies it. */
export interface RegisteredCompany {
  id: number;
  name: string;
}

/** How a registration ended: the company was created, its name belongs to another company, or it failed for any other reason. */
export type RegistrationResult =
  | { status: "created"; company: RegisteredCompany }
  | { status: "nameTaken" }
  | { status: "failed" };

/** Sends the requests about companies to the server. */
export class CompaniesApi {
  /** Register the company and return how it ended, with the company as the server saved it if it was created. Not reaching the server counts as a failure. */
  static async register(
    registration: CompanyRegistration,
  ): Promise<RegistrationResult> {
    try {
      const response = await window.fetch(ApiPaths.COMPANIES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registration),
      });
      if (response.status === HttpStatus.CONFLICT) {
        return { status: "nameTaken" };
      }
      if (response.status !== HttpStatus.CREATED) {
        return { status: "failed" };
      }
      const company = (await response.json()) as RegisteredCompany;
      return { status: "created", company };
    } catch {
      // The network failed or the answer was not JSON, so there is no company to show.
      return { status: "failed" };
    }
  }
}
