import { HttpStatus } from "@/routes/demo/constants";

/** How asking for a list ended: the server sent it, or it failed for any reason. */
export type ListResult<Item> =
  | { status: "loaded"; items: Item[] }
  | { status: "failed" };

/** Sends the requests that ask the server for a list. */
export class ListRequest {
  /** Ask that path for its list and return it in the server's order. Not reaching the server or an answer that cannot be read counts as a failure. */
  static async send<Item>(path: string): Promise<ListResult<Item>> {
    try {
      const response = await window.fetch(path);
      if (response.status !== HttpStatus.OK) {
        return { status: "failed" };
      }
      const items = (await response.json()) as Item[];
      return { status: "loaded", items };
    } catch {
      // The network failed or the answer was not JSON, so there is no list to show.
      return { status: "failed" };
    }
  }
}
