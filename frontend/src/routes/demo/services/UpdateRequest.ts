import { HttpStatus } from "@/routes/demo/constants";

/** How a request to change something ended: the server saved it, or it failed for any reason. */
export type UpdateResult<Saved> =
  | { status: "saved"; saved: Saved }
  | { status: "failed" };

/** Sends the requests that replace something on the server. */
export class UpdateRequest {
  /** Send the body as JSON to that path and return how it ended, with what the server saved. Not reaching the server or an answer that cannot be read counts as a failure. */
  static async send<Saved>(
    path: string,
    body: object,
  ): Promise<UpdateResult<Saved>> {
    try {
      const response = await window.fetch(path, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.status !== HttpStatus.OK) {
        return { status: "failed" };
      }
      return { status: "saved", saved: (await response.json()) as Saved };
    } catch {
      // The network failed or the answer was not JSON, so there is nothing saved to show.
      return { status: "failed" };
    }
  }
}
