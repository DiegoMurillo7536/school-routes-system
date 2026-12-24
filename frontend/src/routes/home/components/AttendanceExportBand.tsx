import { SpreadsheetIcon } from "@/routes/home/components/AttendanceIllustrations";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** Dark band below the ways to record attendance that tells the visitor the attendance can be exported to Excel. */
export default class AttendanceExportBand extends LocalizedComponent {
  /** Render the spreadsheet icon beside the export title and sentence, or above them on narrow screens. */
  render() {
    return (
      <div className="mt-6 flex flex-col items-start gap-6 rounded-[28px] bg-persian-blue-950 px-7 py-6 text-white md:flex-row md:items-center">
        <SpreadsheetIcon />
        <div className="flex-1">
          <h3 className="text-[22px] font-semibold">
            {this.copy.attendanceExportTitle}
          </h3>
          <p className="mt-1.5 text-base leading-[1.55] text-indigo-200">
            {this.copy.attendanceExportText}
          </p>
        </div>
      </div>
    );
  }
}
