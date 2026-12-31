import EmptyListPanel from "@/routes/demo/components/EmptyListPanel";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the panel needs: the name of the school or of the company and what to do when the visitor wants to register a student. */
interface NoStudentsProps {
  ownerName: string;
  onRegister: () => void;
}

/** Panel shown instead of the list while a school or a company has no students, which offers to register one. */
export default class NoStudents extends LocalizedComponent<NoStudentsProps> {
  /** Render the panel with that name. */
  render() {
    const { ownerName, onRegister } = this.props;
    const { studentNoneYet, studentRegister } = this.copy;
    return (
      <EmptyListPanel
        heading={studentNoneYet(ownerName)}
        registerLabel={studentRegister}
        onRegister={onRegister}
      />
    );
  }
}
