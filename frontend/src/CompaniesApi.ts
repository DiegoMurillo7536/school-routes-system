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

/** Sends the requests about companies to the server. */
export class CompaniesApi {
  /** Register the company and return it as the server saved it, or undefined if the server did not create it or could not be reached. */
  static async register(
    registration: CompanyRegistration,
  ): Promise<RegisteredCompany | undefined> {
    try {
      const response = await window.fetch(ApiPaths.COMPANIES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registration),
      });
      if (response.status !== HttpStatus.CREATED) {
        return undefined;
      }
      return (await response.json()) as RegisteredCompany;
    } catch {
      // The network failed or the answer was not JSON, so there is no company to show.
      return undefined;
    }
  }
}
