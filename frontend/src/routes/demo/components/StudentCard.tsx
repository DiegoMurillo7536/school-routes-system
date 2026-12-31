import StudentPortrait from "@/routes/demo/components/StudentPortrait";
import { type DrawnStudent } from "@/routes/demo/utils/DrawnStudents";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the card needs: the student. */
interface StudentCardProps {
  student: DrawnStudent;
}

/** One student in the list of the students of a school or of a company. */
export default class StudentCard extends LocalizedComponent<StudentCardProps> {
  /** Render the list item with a small portrait beside the name, the course, the schedule, the name of the parent and, for a company, the school and the bus. */
  render() {
    const { look, name, course, shift, parent, route } = this.props.student;
    const {
      studentFields,
      studentShiftLabel,
      studentShifts,
      studentGroups,
      studentRouteFields,
    } = this.copy;
    return (
      <li className="flex items-center gap-4 rounded-card border-[1.5px] border-slate-300 px-4 py-3.5">
        <StudentPortrait look={look} size={84} />
        <div className="min-w-0 flex-1 text-base leading-normal wrap-anywhere text-slate-600">
          <h2 className="text-lg font-semibold text-brand-950">{name}</h2>
          <p>{`${studentFields["student.course"].label}: ${course} · ${studentShiftLabel}: ${studentShifts[shift]}`}</p>
          <p>{`${studentGroups.parent}: ${parent.name}`}</p>
          {route && (
            <p>{`${studentRouteFields.school}: ${route.school.name} · ${studentRouteFields.bus}: ${route.bus.plate}`}</p>
          )}
        </div>
      </li>
    );
  }
}
