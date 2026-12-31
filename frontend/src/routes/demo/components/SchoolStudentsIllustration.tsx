import StudentRow from "@/routes/demo/components/StudentRow";
import WideStreet from "@/routes/demo/components/WideStreet";
import { SchoolNameSign } from "@/routes/demo/constants";
import { type DrawnStudent } from "@/routes/demo/utils/DrawnStudents";
import { PaintedName } from "@/routes/demo/utils/PaintedName";
import Cloud from "@/shared/drawings/Cloud";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import School from "@/shared/drawings/School";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the drawing needs: the name of the school for its sign and its students, in the order of their row. */
interface SchoolStudentsIllustrationProps {
  schoolName: string;
  students: readonly Pick<DrawnStudent, "id" | "name" | "look">[];
}

/** Wide drawing of a school with its name, shortened if it is long, on its sign, and a row with its students, if it has any, on the street beside it. */
export default class SchoolStudentsIllustration extends LocalizedComponent<SchoolStudentsIllustrationProps> {
  /** Render the school with its name on the sign. */
  private renderSchool() {
    const paintedName = new PaintedName(
      this.props.schoolName,
      this.copy.defaultSchoolName,
      SchoolNameSign,
    );
    return <School x={300} y={330} sign={paintedName.text} signFontSize={paintedName.fontSize} />;
  }

  /** Render the accessible drawing in a rounded frame as wide as its place. It is never cropped, because the school and its students fill it from side to side. */
  render() {
    const { schoolName, students } = this.props;
    const { schoolStudentsIllustrationName, schoolNoStudentsIllustrationName } =
      this.copy;
    const name = students.length > 0
      ? schoolStudentsIllustrationName(
          schoolName,
          students.map((student) => student.name),
        )
      : schoolNoStudentsIllustrationName(schoolName);
    return (
      <svg viewBox="0 0 1104 390" role="img" aria-label={name} className="block h-auto w-full rounded-panel">
        <WideStreet>
          <circle cx="1010" cy="66" r="36" fill={Palette.SUN_YELLOW} />
          <Cloud x={96} y={70} />
        </WideStreet>
        {this.renderSchool()}
        <StudentRow students={students} />
      </svg>
    );
  }
}
