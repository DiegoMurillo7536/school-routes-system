import { HttpStatus } from "@/routes/demo/constants";

/** The result of something that was not created because its name belongs to another one. */
interface NameTaken {
  status: "nameTaken";
}

/** The result of something that was not created for a reason that the page does not tell apart. */
interface Failed {
  status: "failed";
}

/** The result of something that was not created because the value of one of its fields belongs to another one. */
interface FieldTaken<Field> {
  status: "fieldTaken";
  field: Field;
}

/** How creating something with fields that cannot be repeated ends when it is not created: the value of one of them is taken, or it failed for any other reason. */
export type FieldCreationFailure<Field> = FieldTaken<Field> | Failed;

/** How creating something with a name of its own ends when it is not created: its name belongs to another one, or it failed for any other reason. */
export type CreationFailure = NameTaken | Failed;

/** How a request to create something ended: the server created it, it was in conflict with something already saved, or it failed for any other reason. */
export type CreationResult<Created, Conflict> =
  | { status: "created"; created: Created }
  | Conflict
  | Failed;

/** Sends the requests that create something on the server. */
export class CreationRequest {
  /** Create something with a name of its own, whose only possible conflict is that name, and return how it ended. */
  static async send<Created>(
    path: string,
    body: object,
  ): Promise<CreationResult<Created, NameTaken>> {
    return CreationRequest.sendWithConflict<Created, NameTaken>(
      path,
      body,
      () => ({ status: "nameTaken" }),
    );
  }

  /** Create something whose only possible conflicts are the values of those fields, because they are taken or no longer valid, named as the server names them, and return how it ended, with the field that the server blames. One that is not among them counts as a failure. */
  static async sendWithUniqueFields<Created, Field extends string>(
    path: string,
    body: object,
    uniqueFields: readonly Field[],
  ): Promise<CreationResult<Created, FieldCreationFailure<Field>>> {
    return CreationRequest.sendWithConflict<
      Created,
      FieldCreationFailure<Field>
    >(path, body, async (response) => {
      const { detail } = (await response.json()) as {
        detail?: { field?: string };
      };
      const field = uniqueFields.find((name) => name === detail?.field);
      return field ? { status: "fieldTaken", field } : { status: "failed" };
    });
  }

  /** Send the body as JSON to that path and return how it ended, with what the server saved if it was created, or with what readConflict makes of the answer if it was in conflict. Not reaching the server or an answer that cannot be read counts as a failure. */
  private static async sendWithConflict<Created, Conflict>(
    path: string,
    body: object,
    readConflict: (response: Response) => Conflict | Promise<Conflict>,
  ): Promise<CreationResult<Created, Conflict>> {
    try {
      const response = await window.fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.status === HttpStatus.CONFLICT) {
        return await readConflict(response);
      }
      if (response.status !== HttpStatus.CREATED) {
        return { status: "failed" };
      }
      const created = (await response.json()) as Created;
      return { status: "created", created };
    } catch {
      // The network failed or the answer could not be read, so there is nothing created to show.
      return { status: "failed" };
    }
  }
}
