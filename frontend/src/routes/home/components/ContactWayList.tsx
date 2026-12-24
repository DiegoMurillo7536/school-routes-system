import {
  ContactIllustrationPalette,
  ContactWayLinks,
} from "@/routes/home/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** List of the ways to make contact, each a white rounded card that is entirely a link, with a colored dot, its name above its line, and an arrow. */
export default class ContactWayList extends LocalizedComponent {
  /** The dot color of each way, matching the stops in the contact illustration, in the same order as the ways in the page copy. */
  private static readonly DOT_COLORS_IN_ORDER = [
    ContactIllustrationPalette.NAVY,
    ContactIllustrationPalette.BRAND_BLUE,
    ContactIllustrationPalette.GREEN,
  ] as const;

  /** Render the ways one above the other, each opening its address in the same tab, with the dot and the arrow hidden from assistive technology. */
  render() {
    return (
      <ol role="list" className="mt-7 flex flex-col gap-3">
        {this.copy.contactWays.map((way, index) => (
          <li key={index}>
            <a
              href={ContactWayLinks.IN_ORDER[index]}
              className="grid min-h-16 grid-cols-[auto_1fr_auto] items-center gap-x-4 rounded-[18px] bg-white px-5 py-3 text-persian-blue-950 no-underline hover:text-persian-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persian-blue-600"
            >
              <span
                aria-hidden="true"
                className="row-span-2 size-6 rounded-full"
                style={{
                  backgroundColor: ContactWayList.DOT_COLORS_IN_ORDER[index],
                }}
              />
              <span className="col-start-2 self-end font-display text-lg font-semibold">
                {way.name}
              </span>
              <span className="col-start-2 row-start-2 self-start text-sm text-slate-600">
                {way.line}
              </span>
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                aria-hidden="true"
                className="col-start-3 row-span-2 row-start-1"
              >
                <path
                  d="M5 12 H18 M13 7 l5 5 l-5 5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </li>
        ))}
      </ol>
    );
  }
}
