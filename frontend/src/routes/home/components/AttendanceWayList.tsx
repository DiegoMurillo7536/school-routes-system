import { AttendanceWayCardClasses } from "@/routes/home/constants";
import {
  PhotoAttendanceIllustration,
  WebAttendanceIllustration,
} from "@/routes/home/components/AttendanceIllustrations";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** List of the ways to record attendance, each a rounded card with its illustration on top, then its title and sentence. */
export default class AttendanceWayList extends LocalizedComponent {
  /** The illustration of each way, in the same order as the ways in the page copy. */
  private static readonly ILLUSTRATIONS_IN_ORDER = [
    WebAttendanceIllustration,
    PhotoAttendanceIllustration,
  ] as const;

  /** Render the ways side by side, or one above the other on narrow screens. */
  render() {
    return (
      <ul role="list" className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {this.copy.attendanceWays.map((way, index) => {
          const Illustration = AttendanceWayList.ILLUSTRATIONS_IN_ORDER[index];
          return (
            <li
              key={index}
              className={`flex flex-col gap-5 rounded-[28px] p-7 ${AttendanceWayCardClasses.IN_ORDER[index]}`}
            >
              <Illustration name={way.illustration} />
              <div>
                <h3 className="text-[22px] font-semibold text-persian-blue-950">
                  {way.title}
                </h3>
                <p className="mt-2 text-base leading-[1.55] text-slate-700">
                  {way.text}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }
}
