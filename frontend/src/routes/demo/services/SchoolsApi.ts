import { ApiPaths } from "@/routes/demo/constants";
import {
  type CreationFailure,
  CreationRequest,
} from "@/routes/demo/services/CreationRequest";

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
  | CreationFailure;

/** Sends the requests about schools to the server. */
export class SchoolsApi {
  /** Create the school and return how it ended, with the school as the server saved it if it was created. Not reaching the server counts as a failure. */
  static async create(creation: SchoolCreation): Promise<SchoolCreationResult> {
    const result = await CreationRequest.send<CreatedSchool>(
      ApiPaths.SCHOOLS,
      creation,
    );
    return result.status === "created"
      ? { status: "created", school: result.created }
      : result;
  }
}
