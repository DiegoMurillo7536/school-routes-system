import { createRef, type ReactNode } from "react";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the page needs: its title, its drawing, the reason why there is no form and what to do when the visitor goes back. */
interface StudentFormUnavailableProps {
  heading: string;
  drawing: ReactNode;
  children: ReactNode;
  onBack: () => void;
}

/** The page shown instead of the form to register a student of a company while there is nothing to choose in it. */
export default class StudentFormUnavailable extends LocalizedComponent<StudentFormUnavailableProps> {
  /** The page, to move the focus to its title. */
  private readonly page = createRef<SimulationPage>();

  /** Move the keyboard focus to the title, because this page replaces the one with the button that the visitor pressed to open it. */
  componentDidMount() {
    this.page.current?.focusTitle();
  }

  /** Render the page of the simulation, without the notice, with the reason and the button to go back to the students. */
  render() {
    const { heading, drawing, children, onBack } = this.props;
    return (
      <SimulationPage
        ref={this.page}
        heading={heading}
        noticeHidden
        drawing={drawing}
        drawingPlace="above"
      >
        {children}
        <div className="mt-6">
          <SecondaryButton type="button" onClick={onBack}>
            {this.copy.studentBackToList}
          </SecondaryButton>
        </div>
      </SimulationPage>
    );
  }
}
