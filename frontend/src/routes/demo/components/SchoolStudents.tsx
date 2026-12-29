import { Component } from "react";
import StudentListPage from "@/routes/demo/components/StudentListPage";
import StudentRegistration from "@/routes/demo/components/StudentRegistration";
import { type CreatedSchool } from "@/routes/demo/services/SchoolsApi";
import { type SavedStudent } from "@/routes/demo/services/StudentsApi";

/** What the component needs: the school that the students belong to. */
interface SchoolStudentsProps {
  school: CreatedSchool;
}

/** The state of SchoolStudents: the students registered in this visit, newest first. */
interface SchoolStudentsState {
  students: SavedStudent[];
}

/** Keeps the students that the visitor registers in the school and shows either the form to register one or, once there is one, the page with all of them. */
export default class SchoolStudents extends Component<
  SchoolStudentsProps,
  SchoolStudentsState
> {
  state: SchoolStudentsState = { students: [] };

  /** Put the student just saved before the others. */
  private readonly addStudent = (student: SavedStudent) => {
    this.setState(({ students }) => ({ students: [student, ...students] }));
  };

  /** Render the form or the page with the students. */
  render() {
    const { school } = this.props;
    const { students } = this.state;
    const newest = students.at(0);
    return newest ? (
      <StudentListPage
        schoolName={school.name}
        students={students}
        savedName={newest.name}
      />
    ) : (
      <StudentRegistration school={school} onSaved={this.addStudent} />
    );
  }
}
