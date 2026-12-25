import { ApiPaths, HttpStatus } from "@/routes/demo/constants";

/** What the visitor enters to create a school, in the shape the server expects. */
export interface SchoolCreation {
  name: string;
  company_ids: number[];
}

/** A school saved on the server, as the server identifies it. */
export interface CreatedSchool {
  id: number;
  name: string;
}

/** How creating a school ended: the school was created, its name belongs to another school, or it failed for any other reason. */
export type SchoolCreationResult =
  | { status: "created"; school: CreatedSchool }
  | { status: "nameTaken" }
  | { status: "failed" };

/** Sends the requests about schools to the server. */
export class SchoolsApi {
  /** Create the school and return how it ended, with the school as the server saved it if it was created. Not reaching the server counts as a failure. */
  static async create(creation: SchoolCreation): Promise<SchoolCreationResult> {
    try {
      const response = await window.fetch(ApiPaths.SCHOOLS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(creation),
      });
      if (response.status === HttpStatus.CONFLICT) {
        return { status: "nameTaken" };
      }
      if (response.status !== HttpStatus.CREATED) {
        return { status: "failed" };
      }
      const school = (await response.json()) as CreatedSchool;
      return { status: "created", school };
    } catch {
      // The network failed or the answer was not JSON, so there is no school to show.
      return { status: "failed" };
    }
  }
}
