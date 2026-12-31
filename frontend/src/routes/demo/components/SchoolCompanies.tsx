import { createRef } from "react";
import CompanyChecklist from "@/routes/demo/components/CompanyChecklist";
import FailureAlert from "@/routes/demo/components/FailureAlert";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import SecondaryButton from "@/routes/demo/components/SecondaryButton";
import { type LocatedCompany } from "@/routes/demo/services/CompaniesApi";
import {
  type ListedSchool,
  SchoolsApi,
} from "@/routes/demo/services/SchoolsApi";
import { CompanyMarks } from "@/routes/demo/utils/CompanyMarks";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the checklist needs: the school with its saved companies, the marked ones, in the order they were marked, whom to tell when the marks change, when a save starts or ends and when the companies are saved, and what to do when the visitor cancels. */
interface SchoolCompaniesProps {
  school: ListedSchool;
  markedCompanies: readonly LocatedCompany[];
  onMark: (companies: LocatedCompany[]) => void;
  onSavingChange: (saving: boolean) => void;
  onSaved: (companies: LocatedCompany[]) => void;
  onCancel: () => void;
}

/** The state of SchoolCompanies: whether the visitor tried to save with no company marked, and whether the last save failed. */
interface SchoolCompaniesState {
  companyMissing: boolean;
  savingFailed: boolean;
}

/** The checklist to change the companies of an existing school, which starts with its own. */
export default class SchoolCompanies extends LocalizedComponent<
  SchoolCompaniesProps,
  SchoolCompaniesState
> {
  state: SchoolCompaniesState = { companyMissing: false, savingFailed: false };

  /** The checklist, to move the focus to its first card. */
  private readonly checklist = createRef<CompanyChecklist>();

  /** Whether a save is waiting for the server's answer. It is not state because a second press must see it at once. */
  private isSaving = false;

  /** Whether the component is on the page, because an answer that arrives later must not change it. */
  private isOnPage = false;

  /** Keep that the component is on the page and move the keyboard focus to the first company, because the button that opened the checklist is gone. */
  componentDidMount() {
    this.isOnPage = true;
    this.checklist.current?.focusFirstCard();
  }

  /** Keep that the component has left the page. */
  componentWillUnmount() {
    this.isOnPage = false;
  }

  /** Mark that company, or unmark it if it was marked, and remove the error of a missing company. */
  private readonly toggleCompany = (company: LocatedCompany) => {
    const { markedCompanies, onMark } = this.props;
    onMark(CompanyMarks.toggle(markedCompanies, company));
    this.setState({ companyMissing: false });
  };

  /** Leave the companies as they were, unless a save is on its way, because they may already be changed. */
  private readonly cancel = () => {
    if (!this.isSaving) {
      this.props.onCancel();
    }
  };

  /** Keep whether a save is on its way and pass it on. */
  private changeSaving(saving: boolean) {
    this.isSaving = saving;
    this.props.onSavingChange(saving);
  }

  /** Save the marked companies, unless a save is already on its way, and pass on what the server saved or, if it fails, say so and keep the marks. With no company marked, nothing is sent: the checklist asks for one and gets the focus. */
  private readonly save = async () => {
    if (this.isSaving) {
      return;
    }
    const { school, markedCompanies, onSaved } = this.props;
    const companyMissing = markedCompanies.length === 0;
    this.setState({ companyMissing, savingFailed: false });
    if (companyMissing) {
      this.checklist.current?.focusFirstCard();
      return;
    }
    this.changeSaving(true);
    const result = await SchoolsApi.changeCompanies(
      school.id,
      markedCompanies.map(({ id }) => id),
    );
    this.changeSaving(false);
    if (!this.isOnPage) {
      return;
    }
    if (result.status === "saved") {
      onSaved(result.saved);
    } else {
      this.setState({ savingFailed: true });
    }
  };

  /** Render the checklist with the companies of the school first and, below it, the alert that saving failed, which takes no space while it is empty, and the buttons. */
  render() {
    const { school, markedCompanies } = this.props;
    const { companyMissing, savingFailed } = this.state;
    const {
      schoolCompaniesSave,
      schoolCompaniesCancel,
      schoolCompaniesSavingFailed,
    } = this.copy;
    return (
      <CompanyChecklist
        ref={this.checklist}
        firstCompanies={school.companies}
        markedIds={markedCompanies.map(({ id }) => id)}
        companyMissing={companyMissing}
        onToggle={this.toggleCompany}
      >
        <div className="mt-4.5">
          <FailureAlert
            message={savingFailed ? schoolCompaniesSavingFailed : undefined}
          />
          <div className="flex flex-wrap gap-3">
            <div className="w-fit">
              <PrimaryButton type="button" onClick={this.save}>
                {schoolCompaniesSave}
              </PrimaryButton>
            </div>
            <SecondaryButton type="button" onClick={this.cancel}>
              {schoolCompaniesCancel}
            </SecondaryButton>
          </div>
        </div>
      </CompanyChecklist>
    );
  }
}
