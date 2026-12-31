import StudentPortrait from "@/routes/demo/components/StudentPortrait";
import {
  BusColorOptions,
  StudentCardDetailSign,
  StudentCardLines,
  StudentCardNameSign,
  StudentCardSchoolSign,
  type StudentLook,
} from "@/routes/demo/constants";
import { type StudentRoute } from "@/routes/demo/services/StudentsApi";
import { PaintedName } from "@/routes/demo/utils/PaintedName";
import { type StudentShift } from "@/shared/constants";
import Bus from "@/shared/drawings/Bus";
import Cloud from "@/shared/drawings/Cloud";
import {
  DrawingFont,
  DrawingPalette as Palette,
} from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the drawing needs: the name of the school, the look of the student and what the visitor has entered so far, where a text may be empty and the schedule may be missing. The card of a company also needs the line of the bus, which has none until the visitor chooses it. */
interface StudentCardIllustrationProps {
  schoolName: string;
  look: StudentLook;
  studentName: string;
  course: string;
  shift?: StudentShift;
  parentName: string;
  busLine?: { bus?: StudentRoute["bus"] };
}

/** Drawing of the card of a student, which hangs from its lanyard over the hills, with the school, the name, the course, the schedule, the parent and, for a company, the bus, each one shortened if it is long. */
export default class StudentCardIllustration extends LocalizedComponent<StudentCardIllustrationProps> {
  /** Render the sky, the sun, a cloud and the hills. */
  private renderLandscape() {
    return (
      <>
        <rect width="520" height="640" fill={Palette.PALE_SKY_BLUE} />
        <circle cx="452" cy="70" r="32" fill={Palette.SUN_YELLOW} />
        <Cloud x={78} y={92} scale={0.9} />
        <path d="M0 470 Q130 410 270 456 T520 430 V640 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 540 Q150 500 300 534 T520 516 V640 H0Z" fill={Palette.NEAR_HILL} />
      </>
    );
  }

  /** Render the lanyard with its clip and the empty card, with a colored top that has the slot for the clip. */
  private renderBlankCard() {
    return (
      <>
        <path d="M206 0 L250 112 M314 0 L270 112" stroke={Palette.BRAND_BLUE} strokeWidth="16" />
        <rect x="246" y="100" width="28" height="30" rx="6" fill={Palette.DARK_SLATE} />
        <rect x="86" y="126" width="348" height="460" rx="26" fill={Palette.WHITE} stroke={Palette.LIGHT_SLATE} strokeWidth="2" />
        <path d="M86 196 V152 Q86 126 112 126 H408 Q434 126 434 152 V196Z" fill={Palette.BRAND_BLUE} />
        <rect x="236" y="138" width="48" height="10" rx="5" fill={Palette.NAVY} />
        <path d="M116 428 H404" stroke={Palette.LIGHT_SLATE} strokeWidth="2" />
      </>
    );
  }

  /** Render the name of the school, which a company has yet to choose, at the top and the name of the student below the photo. */
  private renderNames() {
    const { schoolName, studentName, busLine } = this.props;
    const { defaultSchoolName, studentCardNoName, studentCardNoSchool } = this.copy;
    const school = new PaintedName(schoolName, busLine ? studentCardNoSchool : defaultSchoolName, StudentCardSchoolSign);
    const student = new PaintedName(studentName, studentCardNoName, StudentCardNameSign);
    return (
      <g textAnchor="middle" fontFamily={DrawingFont.FAMILY}>
        <text x="260" y="180" fontWeight="600" fontSize={school.fontSize} fill={Palette.WHITE}>{school.text}</text>
        <text x="260" y="406" fontWeight="700" fontSize={student.fontSize} fill={Palette.NAVY}>{student.text}</text>
      </g>
    );
  }

  /** Render one line of the card: the label on the left and the value, or what the card shows without it, on the right. */
  private renderDetail(y: number, label: string, value: string, emptyValue: string) {
    const painted = new PaintedName(value, emptyValue, StudentCardDetailSign);
    return (
      <g fontFamily={DrawingFont.FAMILY} fontWeight="600">
        <text x="116" y={y} fontSize="16" fill={Palette.DARK_SLATE}>{label}</text>
        <text x="404" y={y} textAnchor="end" fontSize={painted.fontSize} fill={Palette.NAVY}>{painted.text}</text>
      </g>
    );
  }

  /** Render the line of the bus, if the card has one: once it is chosen, its plate, with a small bus of its color in the room left between the label and the longest plate. */
  private renderBusLine() {
    const { busLine } = this.props;
    const { studentRouteFields, studentCardNoBus } = this.copy;
    return busLine && (
      <>
        {this.renderDetail(StudentCardLines.BUS, studentRouteFields.bus, busLine.bus?.plate ?? "", studentCardNoBus)}
        {busLine.bus && <Bus x={178} y={561} scale={0.1} paint={BusColorOptions.PAINTS[busLine.bus.color]} />}
      </>
    );
  }

  /** Render the accessible drawing in a rounded frame as wide as its place, up to the width it has beside the form. */
  render() {
    const { look, course, shift, parentName, busLine } = this.props;
    const {
      studentCardIllustrationName, studentCompanyCardIllustrationName, studentCardNoDetail, studentCardNoName,
      studentFields, studentGroups, studentShiftLabel, studentShifts,
    } = this.copy;
    const name = busLine ? studentCompanyCardIllustrationName : studentCardIllustrationName;
    const lines = busLine ? StudentCardLines.COMPANY : StudentCardLines.SCHOOL;
    return (
      <svg viewBox="0 0 520 640" role="img" aria-label={name} className="mx-auto block h-auto w-full max-w-xl rounded-panel">
        {this.renderLandscape()}
        {this.renderBlankCard()}
        <StudentPortrait x={185} y={216} size={150} look={look} />
        {this.renderNames()}
        {this.renderDetail(lines.COURSE, studentFields["student.course"].label, course, studentCardNoDetail)}
        {this.renderDetail(lines.SHIFT, studentShiftLabel, shift ? studentShifts[shift] : "", studentCardNoDetail)}
        {this.renderDetail(lines.PARENT, studentGroups.parent, parentName, studentCardNoName)}
        {this.renderBusLine()}
      </svg>
    );
  }
}
