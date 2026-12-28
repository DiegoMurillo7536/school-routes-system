import { HttpStatus } from "@/routes/demo/constants";

/** How creating something ends when it is not created: its name belongs to another one, or it failed for any other reason. */
export type CreationFailure = { status: "nameTaken" } | { status: "failed" };

/** How a request to create something ended: the server created it, or it did not. */
export type CreationResult<Created> =
  | { status: "created"; created: Created }
  | CreationFailure;

/** Sends the requests that create something with a name of its own on the server. */
export class CreationRequest {
  /** Send the body as JSON to that path and return how it ended, with what the server saved if it was created. Not reaching the server counts as a failure. */
  static async send<Created>(
    path: string,
    body: object,
  ): Promise<CreationResult<Created>> {
    try {
      const response = await window.fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.status === HttpStatus.CONFLICT) {
        return { status: "nameTaken" };
      }
      if (response.status !== HttpStatus.CREATED) {
        return { status: "failed" };
      }
      const created = (await response.json()) as Created;
      return { status: "created", created };
    } catch {
      // The network failed or the answer was not JSON, so there is nothing created to show.
      return { status: "failed" };
    }
  }
}
