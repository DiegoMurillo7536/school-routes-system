import { type SavedStudent } from "@/routes/demo/services/StudentsApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the card needs: the saved student. */
interface StudentCardProps {
  student: SavedStudent;
}

/** One student in the list of the students of a school. */
export default class StudentCard extends LocalizedComponent<StudentCardProps> {
  /** Render the list item with the name, the course, the schedule and the name of the parent. */
  render() {
    const { name, course, shift, parent } = this.props.student;
    const { studentFields, studentShiftLabel, studentShifts, studentGroups } =
      this.copy;
    return (
      <li className="rounded-card border-[1.5px] border-slate-300 px-4 py-3.5 text-base leading-normal wrap-anywhere text-slate-600">
        <h2 className="text-lg font-semibold text-brand-950">{name}</h2>
        <p>{`${studentFields["student.course"].label}: ${course} · ${studentShiftLabel}: ${studentShifts[shift]}`}</p>
        <p>{`${studentGroups.parent}: ${parent.name}`}</p>
      </li>
    );
  }
}
