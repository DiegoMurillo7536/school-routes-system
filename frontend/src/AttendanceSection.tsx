import AttendanceWayList from "./AttendanceWayList";
import { SpreadsheetIconPalette } from "./constants";
import LocalizedComponent from "./LocalizedComponent";
import SectionIntro from "./SectionIntro";

/** Section that presents how route administrators and monitors record attendance. */
export default class AttendanceSection extends LocalizedComponent {
  /** Render the attendance heading and its intro line on a white background, then the ways to record attendance and the export band. */
  render() {
    return (
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 pt-20 pb-24">
          <SectionIntro
            heading={this.copy.attendanceHeading}
            intro={this.copy.attendanceIntro}
          />
          <AttendanceWayList />
          <div className="mt-6 flex flex-col items-start gap-6 rounded-[28px] bg-persian-blue-950 px-7 py-6 text-white md:flex-row md:items-center">
            <svg
              viewBox="0 0 64 64"
              width="64"
              height="64"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="8"
                y="6"
                width="48"
                height="52"
                rx="8"
                fill={SpreadsheetIconPalette.SHEET_GREEN}
              />
              <path
                d="M8 24 H56 M8 38 H56 M26 6 V58"
                stroke={SpreadsheetIconPalette.WHITE}
                strokeWidth="2.5"
                opacity="0.7"
              />
              <path
                d="M34 28 l12 14 M46 28 l-12 14"
                stroke={SpreadsheetIconPalette.WHITE}
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
            <div className="flex-1">
              <h3 className="text-[22px] font-semibold">
                {this.copy.attendanceExportTitle}
              </h3>
              <p className="mt-1.5 text-base leading-[1.55] text-indigo-200">
                {this.copy.attendanceExportText}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }
}
