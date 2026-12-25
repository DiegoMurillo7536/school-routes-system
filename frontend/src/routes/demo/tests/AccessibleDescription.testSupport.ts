/** Reads what a screen reader adds to the name of an element. */
export class AccessibleDescription {
  /** Return the text of the elements that aria-describedby names, or "" if there are none. */
  static of(element: HTMLElement) {
    return (element.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ")
      .trim();
  }
}
