import { Component } from "react";
import StudentFigure from "@/routes/demo/components/StudentFigure";
import { WideStudentRow } from "@/routes/demo/constants";
import { type DrawnStudent } from "@/routes/demo/utils/DrawnStudents";

/** What the row needs: its students, in order. */
interface StudentRowProps {
  students: readonly Pick<DrawnStudent, "id" | "look">[];
}

/** The students on the right side of a wide drawing. */
export default class StudentRow extends Component<StudentRowProps> {
  /** Render the students, if there are any, in a centered row, closer together when there are many. The first one greets. */
  render() {
    const { students } = this.props;
    const count = students.length;
    const step = Math.min(WideStudentRow.MAX_STEP, WideStudentRow.WIDTH / count);
    const firstX = WideStudentRow.CENTER_X - ((count - 1) * step) / 2;
    return students.map(({ id, look }, index) => (
      <StudentFigure key={id} x={firstX + index * step} y={WideStudentRow.GROUND_Y} scale={3.4} look={look} greeting={index === 0} />
    ));
  }
}
