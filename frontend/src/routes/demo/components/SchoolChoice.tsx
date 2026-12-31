import { createRef } from "react";
import ChosenSchool from "@/routes/demo/components/ChosenSchool";
import EmptyListPanel from "@/routes/demo/components/EmptyListPanel";
import LoadedList from "@/routes/demo/components/LoadedList";
import SchoolCard from "@/routes/demo/components/SchoolCard";
import { type LocatedCompany } from "@/routes/demo/services/CompaniesApi";
import {
  type ListedSchool,
  SchoolsApi,
} from "@/routes/demo/services/SchoolsApi";
import { type SavedStudent } from "@/routes/demo/services/StudentsApi";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the list needs: the chosen school with its marked companies, or undefined while none is, whom to tell when the visitor chooses one or changes its companies, whom to give its students when they ask to see them, and what to do when, with no schools, they want to create one. */
interface SchoolChoiceProps {
  chosenSchool?: ListedSchool;
  onChoose: (school: ListedSchool) => void;
  onStudentsLoaded: (school: ListedSchool, students: SavedStudent[]) => void;
  onCreate: () => void;
}

/** The state of SchoolChoice: the companies saved here, by the id of their school, which replace those that the server listed. */
interface SchoolChoiceState {
  savedCompanies: Partial<Record<number, LocatedCompany[]>>;
}

/** The newest schools, to choose one of them, see its students and change its companies. */
export default class SchoolChoice extends LocalizedComponent<
  SchoolChoiceProps,
  SchoolChoiceState
> {
  state: SchoolChoiceState = { savedCompanies: {} };

  /** The group of cards, to find the radio that gets the focus after a retry. */
  private readonly cardsElement = createRef<HTMLFieldSetElement>();

  /** Whether a save of the companies is on its way. It is not state because a press must see it at once. */
  private isSaving = false;

  /** Keep whether a save of the companies is on its way. */
  private readonly followSaving = (saving: boolean) => {
    this.isSaving = saving;
  };

  /** Pass on the school the visitor chose, unless the companies of the current one are being saved. */
  private readonly chooseSchool = (school: ListedSchool) => {
    if (!this.isSaving) {
      this.props.onChoose(school);
    }
  };

  /** Keep the companies that the server saved for that school, for its card, and pass them on for the drawing. */
  private saveCompanies(school: ListedSchool, companies: LocatedCompany[]) {
    this.setState(({ savedCompanies }) => ({
      savedCompanies: { ...savedCompanies, [school.id]: companies },
    }));
    this.props.onChoose({ ...school, companies });
  }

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

  /** Render a card per school in the server's order, with the companies saved last. */
  private renderCards(schools: ListedSchool[]) {
    const { savedCompanies } = this.state;
    return (
      <fieldset
        ref={this.cardsElement}
        className="mt-6 flex min-w-0 flex-col gap-2.5"
      >
        <legend className="mb-3 font-display text-lg font-semibold text-brand-950">
          {this.copy.schoolListName}
        </legend>
        {schools.map((school) =>
          this.renderCard({
            ...school,
            companies: savedCompanies[school.id] ?? school.companies,
          }),
        )}
      </fieldset>
    );
  }

  /** Render the card of one school, which, while it is chosen, shows its companies and the ways to change them and to see its students. */
  private renderCard(school: ListedSchool) {
    const { chosenSchool, onChoose, onStudentsLoaded } = this.props;
    return (
      <SchoolCard
        key={school.id}
        school={school}
        chosen={school.id === chosenSchool?.id}
        onChoose={this.chooseSchool}
      >
        <ChosenSchool
          school={school}
          markedCompanies={chosenSchool?.companies ?? []}
          onMark={(companies) => onChoose({ ...school, companies })}
          onSavingChange={this.followSaving}
          onCompaniesSaved={(companies) =>
            this.saveCompanies(school, companies)
          }
          onStudentsLoaded={onStudentsLoaded}
        />
      </SchoolCard>
    );
  }
}
