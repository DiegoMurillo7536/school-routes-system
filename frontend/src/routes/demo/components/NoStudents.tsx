import EmptyListPanel from "@/routes/demo/components/EmptyListPanel";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the panel needs: the name of the school and what to do when the visitor wants to register a student. */
interface NoStudentsProps {
  schoolName: string;
  onRegister: () => void;
}

/** Panel shown instead of the list while the school has no students, which offers to register one. */
export default class NoStudents extends LocalizedComponent<NoStudentsProps> {
  /** Render the panel with the name of the school. */
  render() {
    const { schoolName, onRegister } = this.props;
    const { studentNoneYet, studentRegister } = this.copy;
    return (
      <EmptyListPanel
        heading={studentNoneYet(schoolName)}
        registerLabel={studentRegister}
        onRegister={onRegister}
      />
    );
  }
}
