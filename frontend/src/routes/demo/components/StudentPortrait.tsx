import { Component } from "react";
import StudentFigure from "@/routes/demo/components/StudentFigure";
import { type StudentLook } from "@/routes/demo/constants";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";

/** What the portrait needs: the look of the student, the length of its sides and, inside another drawing, the place of its top left corner. */
interface StudentPortraitProps {
  look: StudentLook;
  size: number;
  x?: number;
  y?: number;
}

/** A square photo of a student from the chest up, hidden from assistive technology because it is only decoration. */
export default class StudentPortrait extends Component<StudentPortraitProps> {
  /** Render the student on a light background with rounded corners, cut at the bottom edge. */
  render() {
    const { look, size, x, y } = this.props;
    return (
      <svg x={x} y={y} width={size} height={size} viewBox="0 0 150 150" aria-hidden="true" className="shrink-0">
        <rect width="150" height="150" rx="20" fill={Palette.LIGHT_INDIGO} />
        <StudentFigure x={75} y={215} scale={3.75} look={look} />
      </svg>
    );
  }
}
