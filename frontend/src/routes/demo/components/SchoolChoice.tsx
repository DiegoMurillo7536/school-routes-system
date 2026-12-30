import { createRef } from "react";
import ChosenSchool from "@/routes/demo/components/ChosenSchool";
import EmptyListPanel from "@/routes/demo/components/EmptyListPanel";
import LoadedList from "@/routes/demo/components/LoadedList";
import SchoolCard from "@/routes/demo/components/SchoolCard";
import {
  type ListedSchool,
  SchoolsApi,
} from "@/routes/demo/services/SchoolsApi";
import { type SavedStudent } from "@/routes/demo/services/StudentsApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the list needs: the chosen school, or undefined while none is, whom to tell when the visitor chooses one, whom to give its students when they ask to see them, and what to do when, with no schools, they want to create one. */
interface SchoolChoiceProps {
  chosenSchool?: ListedSchool;
  onChoose: (school: ListedSchool) => void;
  onStudentsLoaded: (school: ListedSchool, students: SavedStudent[]) => void;
  onCreate: () => void;
}

/** The newest schools, to choose one of them and see its students. */
export default class SchoolChoice extends LocalizedComponent<SchoolChoiceProps> {
  /** The group of cards, to find the radio that gets the focus after a retry. */
  private readonly cardsElement = createRef<HTMLFieldSetElement>();

  /** Move the keyboard focus to the radio of the first card. */
  private readonly focusFirstCard = () => {
    this.cardsElement.current?.querySelector("input")?.focus();
  };

  /** Render the schools once they are loaded or, if there are none, an offer to create the first one. */
  render() {
    const { schoolsLoadingFailed, schoolNoneYet, schoolCreate } = this.copy;
    return (
      <LoadedList
        load={SchoolsApi.listNewest}
        failureMessage={schoolsLoadingFailed}
        onReloaded={this.focusFirstCard}
      >
        {(schools) =>
          schools.length === 0 ? (
            <EmptyListPanel
              heading={schoolNoneYet}
              registerLabel={schoolCreate}
              onRegister={this.props.onCreate}
            />
          ) : (
            this.renderCards(schools)
          )
        }
      </LoadedList>
    );
  }

  /** Render a card per school in the server's order, where the chosen one shows its companies and the way to its students. */
  private renderCards(schools: ListedSchool[]) {
    const { chosenSchool, onChoose, onStudentsLoaded } = this.props;
    return (
      <fieldset
        ref={this.cardsElement}
        className="mt-6 flex min-w-0 flex-col gap-2.5"
      >
        <legend className="mb-3 font-display text-lg font-semibold text-brand-950">
          {this.copy.schoolListName}
        </legend>
        {schools.map((school) => (
          <SchoolCard
            key={school.id}
            school={school}
            chosen={school.id === chosenSchool?.id}
            onChoose={onChoose}
          >
            <ChosenSchool school={school} onStudentsLoaded={onStudentsLoaded} />
          </SchoolCard>
        ))}
      </fieldset>
    );
  }
}
