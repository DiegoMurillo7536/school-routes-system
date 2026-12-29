import StudentPortrait from "@/routes/demo/components/StudentPortrait";
import { StudentLooks } from "@/routes/demo/constants";
import { type SavedStudent } from "@/routes/demo/services/StudentsApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the card needs: the saved student. */
interface StudentCardProps {
  student: SavedStudent;
}

/** One student in the list of the students of a school. */
export default class StudentCard extends LocalizedComponent<StudentCardProps> {
  /** Render the list item with a small portrait beside the name, the course, the schedule and the name of the parent. */
  render() {
    const { id, name, course, shift, parent } = this.props.student;
    const { studentFields, studentShiftLabel, studentShifts, studentGroups } =
      this.copy;
    return (
      <li className="flex items-center gap-4 rounded-card border-[1.5px] border-slate-300 px-4 py-3.5">
        <StudentPortrait look={StudentLooks.of(id)} size={84} />
        <div className="min-w-0 flex-1 text-base leading-normal wrap-anywhere text-slate-600">
          <h2 className="text-lg font-semibold text-brand-950">{name}</h2>
          <p>{`${studentFields["student.course"].label}: ${course} · ${studentShiftLabel}: ${studentShifts[shift]}`}</p>
          <p>{`${studentGroups.parent}: ${parent.name}`}</p>
        </div>
      </li>
    );
  }
}
