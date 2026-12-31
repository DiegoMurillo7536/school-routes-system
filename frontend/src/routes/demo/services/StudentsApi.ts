import { ApiPaths } from "@/routes/demo/constants";
import {
  CreationRequest,
  type FieldCreationFailure,
} from "@/routes/demo/services/CreationRequest";
import { ListRequest, type ListResult } from "@/routes/demo/services/ListRequest";
import { type SavedBus } from "@/routes/demo/services/BusesApi";
import { type ChosenRoute } from "@/routes/demo/services/RouteOptionsApi";
import {
  type StudentRouteField,
  StudentRouteFields,
  type StudentShift,
  type UniqueStudentField,
  UniqueStudentFields,
} from "@/shared/constants";

/** What the visitor enters to register a student, in the shape the server expects. */
export interface StudentData {
  student: {
    name: string;
    document: string;
    course: string;
    shift: StudentShift;
  };
  parent: { name: string; phone: string; document: string };
}

/** The school and the bus of a student, with what the page shows of them. */
export interface StudentRoute {
  school: { name: string };
  bus: Pick<SavedBus, "plate" | "color">;
}

/** A student saved on the server, with what the page shows of it: neither the documents nor the phone. */
export interface SavedStudent {
  id: number;
  name: string;
  course: string;
  shift: StudentShift;
  parent: { name: string };
  /** Present only in the students of a company. */
  route?: StudentRoute;
}

/** A student as the server lists it, in the shape of the request that saved it, without the private data. */
interface ListedStudent {
  id: number;
  student: Pick<StudentData["student"], "name" | "course" | "shift">;
  parent: { name: string };
}

/** A student as the server lists it for a company. */
type ListedCompanyStudent = ListedStudent & StudentRoute;

/** How saving a student ended: it was saved, the value of a field belongs to another student, the chosen school or bus is no longer of the company, or it failed for any other reason. */
export type StudentSavingResult =
  | { status: "saved"; student: SavedStudent }
  | FieldCreationFailure<UniqueStudentField | StudentRouteField>;

/** Sends the requests about students to the server. */
export class StudentsApi {
  /** Ask for the newest students of the school with that id and return them in the server's order. Not reaching the server counts as a failure. */
  static async listNewest(
    schoolId: number,
  ): Promise<ListResult<SavedStudent>> {
    return StudentsApi.list<ListedStudent>(
      ApiPaths.studentsOf(schoolId),
      StudentsApi.savedFrom,
    );
  }

  /** Ask for the newest students of the company with that id, each one with its school and its bus, and return them in the server's order. Not reaching the server counts as a failure. */
  static async listNewestOfCompany(
    companyId: number,
  ): Promise<ListResult<SavedStudent>> {
    return StudentsApi.list<ListedCompanyStudent>(
      ApiPaths.studentsOfCompany(companyId),
      (listed) => ({
        ...StudentsApi.savedFrom(listed),
        route: { school: listed.school, bus: listed.bus },
      }),
    );
  }

  /** Save the student with its parent in the school with that id and return how it ended, with the student as it was sent, because the server only answers its id. Not reaching the server counts as a failure. */
  static async save(
    schoolId: number,
    data: StudentData,
  ): Promise<StudentSavingResult> {
    return StudentsApi.create(ApiPaths.studentsOf(schoolId), data, data);
  }

  /** Save the student with its parent, in that school and that bus, in the company with that id and return how it ended, like save. */
  static async saveInCompany(
    companyId: number,
    data: StudentData,
    { school, bus }: ChosenRoute,
  ): Promise<StudentSavingResult> {
    return StudentsApi.create(
      ApiPaths.studentsOfCompany(companyId),
      { school_id: school.id, bus_id: bus.id, ...data },
      data,
      { school, bus },
    );
  }

  /** Ask that path for its students and return each one as the page keeps it. */
  private static async list<Listed>(
    path: string,
    toSaved: (listed: Listed) => SavedStudent,
  ): Promise<ListResult<SavedStudent>> {
    const result = await ListRequest.send<Listed>(path);
    return result.status === "loaded"
      ? { status: "loaded", items: result.items.map((item) => toSaved(item)) }
      : result;
  }

  /** Return a listed student as the page keeps it, without its school or its bus. */
  private static savedFrom(
    this: void,
    { id, student, parent }: ListedStudent,
  ): SavedStudent {
    return { id, ...student, parent };
  }

  /** Send the body to that path and return how it ended, with the student made from its data and, for a company, its route. */
  private static async create(
    path: string,
    body: object,
    { student, parent }: StudentData,
    route?: StudentRoute,
  ): Promise<StudentSavingResult> {
    const result = await CreationRequest.sendWithUniqueFields<
      { id: number },
      UniqueStudentField | StudentRouteField
    >(path, body, [...UniqueStudentFields.ALL, ...StudentRouteFields.ALL]);
    if (result.status !== "created") {
      return result;
    }
    const { name, course, shift } = student;
    return {
      status: "saved",
      student: {
        id: result.created.id,
        name,
        course,
        shift,
        parent: { name: parent.name },
        route,
      },
    };
  }
}
