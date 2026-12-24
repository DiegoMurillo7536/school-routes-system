import AttendanceExportBand from "./AttendanceExportBand";
import AttendanceWayList from "./AttendanceWayList";
import LocalizedComponent from "../../../shared/language/LocalizedComponent";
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
          <AttendanceExportBand />
        </div>
      </section>
    );
  }
}
