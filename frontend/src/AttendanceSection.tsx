import LocalizedComponent from "./LocalizedComponent";

/** Section that presents how route administrators and monitors record attendance. */
export default class AttendanceSection extends LocalizedComponent {
  /** Render the attendance heading and its intro line on a white background. */
  render() {
    return (
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 pt-20 pb-24">
          <h2 className="text-center text-3xl font-bold text-persian-blue-950 md:text-[40px] md:leading-tight">
            {this.copy.attendanceHeading}
          </h2>
          <p className="mx-auto mt-3 max-w-[580px] text-center text-[17px] leading-relaxed text-slate-600">
            {this.copy.attendanceIntro}
          </p>
        </div>
      </section>
    );
  }
}
