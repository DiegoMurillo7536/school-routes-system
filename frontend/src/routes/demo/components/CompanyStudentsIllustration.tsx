import CompanyBus from "@/routes/demo/components/CompanyBus";
import StudentRow from "@/routes/demo/components/StudentRow";
import WideStreet from "@/routes/demo/components/WideStreet";
import { EmptyBus } from "@/routes/demo/constants";
import { type DrawnStudent } from "@/routes/demo/utils/DrawnStudents";
import Cloud from "@/shared/drawings/Cloud";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the drawing needs: the name of the company for the sign of the bus and its students, newest first. */
interface CompanyStudentsIllustrationProps {
  companyName: string;
  students: readonly DrawnStudent[];
}

/** Wide drawing of the bus of the newest student of a company, or of an empty one while it has none, with a row with the students on the street beside it. */
export default class CompanyStudentsIllustration extends LocalizedComponent<CompanyStudentsIllustrationProps> {
  /** Render the accessible drawing in a rounded frame as wide as its place. It is never cropped, because the bus and the students fill it from side to side. */
  render() {
    const { companyName, students } = this.props;
    const {
      companyStudentsIllustrationName,
      companyNoStudentsIllustrationName,
    } = this.copy;
    const name =
      students.length > 0
        ? companyStudentsIllustrationName(companyName)
        : companyNoStudentsIllustrationName(companyName);
    const { color, plate } = students.at(0)?.route?.bus ?? EmptyBus.DATA;
    return (
      <svg viewBox="0 0 1104 390" role="img" aria-label={name} className="block h-auto w-full rounded-panel">
        <WideStreet>
          <circle cx="1010" cy="66" r="36" fill={Palette.SUN_YELLOW} />
          <Cloud x={96} y={70} />
        </WideStreet>
        <CompanyBus x={290} y={354} companyName={companyName} color={color} plate={plate} />
        <StudentRow students={students} />
      </svg>
    );
  }
}
