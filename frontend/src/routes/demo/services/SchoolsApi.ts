import { ApiPaths } from "@/routes/demo/constants";
import { type LocatedCompany } from "@/routes/demo/services/CompaniesApi";
import {
  type CreationFailure,
  CreationRequest,
} from "@/routes/demo/services/CreationRequest";
import { ListRequest, type ListResult } from "@/routes/demo/services/ListRequest";
import {
  UpdateRequest,
  type UpdateResult,
} from "@/routes/demo/services/UpdateRequest";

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

/** A saved school with the details that tell it apart in the list of schools. */
export interface ListedSchool extends CreatedSchool {
  /** When the school was created, in ISO 8601 with its time zone. */
  created_at: string;
  companies: LocatedCompany[];
  student_count: number;
}

/** How creating a school ended: the school was created, its name belongs to another school, or it failed for any other reason. */
export type SchoolCreationResult =
  | { status: "created"; school: CreatedSchool }
  | CreationFailure;

/** Sends the requests about schools to the server. */
export class SchoolsApi {
  /** Ask for the newest schools and return them in the server's order. Not reaching the server counts as a failure. */
  static async listNewest(this: void): Promise<ListResult<ListedSchool>> {
    return ListRequest.send<ListedSchool>(ApiPaths.SCHOOLS);
  }

  /** Ask for the schools that work with the company with that id and return them in the server's order. Not reaching the server counts as a failure. */
  static async listOfCompany(
    companyId: number,
  ): Promise<ListResult<CreatedSchool>> {
    return ListRequest.send<CreatedSchool>(
      ApiPaths.schoolsOfCompany(companyId),
    );
  }

  /** Replace the companies of the school with that id and return how it ended, with the companies as the server saved them. Not reaching the server counts as a failure. */
  static async changeCompanies(
    schoolId: number,
    companyIds: number[],
  ): Promise<UpdateResult<LocatedCompany[]>> {
    return UpdateRequest.send<LocatedCompany[]>(
      ApiPaths.companiesOf(schoolId),
      { company_ids: companyIds },
    );
  }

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
