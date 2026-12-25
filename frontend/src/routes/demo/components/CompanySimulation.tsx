import { createRef } from "react";
import {
  type ListedCompany,
  type RegisteredCompany,
} from "@/routes/demo/services/CompaniesApi";
import CompanyBusIllustration from "@/routes/demo/components/CompanyBusIllustration";
import CompanyForm from "@/routes/demo/components/CompanyForm";
import CompanyList from "@/routes/demo/components/CompanyList";
import CompanyTaskSwitch from "@/routes/demo/components/CompanyTaskSwitch";
import SelectionConfirmation from "@/routes/demo/components/SelectionConfirmation";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import { CompanyTaskOptions } from "@/routes/demo/constants";
import { type CompanyTask } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** The company selected for the demo, and whether it was just created instead of chosen in the list. */
interface SelectedCompany extends RegisteredCompany {
  created: boolean;
}

/** The state of CompanySimulation: the task the visitor is on, the company name in the form, the company chosen in the list, or undefined while none is, and the company selected for the demo, or undefined until one is registered or confirmed in the list. */
interface CompanySimulationState {
  task: CompanyTask;
  typedCompanyName: string;
  chosenCompany?: ListedCompany;
  selectedCompany?: SelectedCompany;
}

/** The simulation of a route company: the page of a simulation with the switch between registering a fake route company and choosing an existing one, and the form or the list for it, replaced by a confirmation once a company is selected, beside a bus with the company name painted on it. */
export default class CompanySimulation extends LocalizedComponent<
  object,
  CompanySimulationState
> {
  state: CompanySimulationState = {
    task: CompanyTaskOptions.DEFAULT,
    typedCompanyName: "",
  };

  /** The form, to move the focus to it. */
  private readonly companyForm = createRef<CompanyForm>();

  /** Change to the task the visitor chose, with no company chosen in the list. Pressing the current task again changes nothing. */
  private readonly changeTask = (task: CompanyTask) => {
    if (task !== this.state.task) {
      this.setState({ task, chosenCompany: undefined });
    }
  };

  /** Open the form with the focus on its first field, once it is no longer hidden. */
  private readonly openForm = () => {
    this.setState({ task: "register", chosenCompany: undefined }, () =>
      this.companyForm.current?.focusFirstField(),
    );
  };

  /** Keep the company the visitor chose in the list, to check its card and paint its name on the bus. */
  private readonly chooseCompany = (chosenCompany: ListedCompany) => {
    this.setState({ chosenCompany });
  };

  /** Keep the company name as the visitor writes it, to paint it on the bus. */
  private readonly followCompanyName = (typedCompanyName: string) => {
    this.setState({ typedCompanyName });
  };

  /** Select the company just registered, which replaces the switch and what is below it with the confirmation. */
  private readonly selectCreatedCompany = (company: RegisteredCompany) => {
    this.setState({ selectedCompany: { ...company, created: true } });
  };

  /** Select the company confirmed in the list, which replaces the switch and what is below it with the confirmation. */
  private readonly selectChosenCompany = (company: ListedCompany) => {
    this.setState({ selectedCompany: { ...company, created: false } });
  };

  /** Return the company name to paint on the bus: the selected company's or, until there is one, the typed name while registering and the chosen company's in the list. It is empty when there is none, so that the bus shows the default name. */
  private get busCompanyName() {
    const { chosenCompany, selectedCompany, task, typedCompanyName } =
      this.state;
    if (selectedCompany) {
      return selectedCompany.name;
    }
    return task === "register" ? typedCompanyName : (chosenCompany?.name ?? "");
  }

  /** Render the page of the simulation with the switch and the form or the list of companies, or with the confirmation, which hides the notice, and with the bus as its drawing. The form is only hidden while the visitor is on the other task, so that it keeps what they typed. The list is only on the page while its task is open, so that it loads again each time. */
  render() {
    const { chosenCompany, selectedCompany, task } = this.state;
    return (
      <SimulationPage
        heading={this.copy.demoHeading}
        noticeHidden={selectedCompany !== undefined}
        drawing={<CompanyBusIllustration companyName={this.busCompanyName} />}
      >
        {selectedCompany ? (
          <SelectionConfirmation
            name={selectedCompany.name}
            outcome={
              selectedCompany.created
                ? this.copy.demoCompanyCreated
                : this.copy.demoCompanySelected
            }
          />
        ) : (
          <>
            <CompanyTaskSwitch task={task} onTaskChange={this.changeTask} />
            <div hidden={task !== "register"}>
              <CompanyForm
                ref={this.companyForm}
                onCompanyNameChange={this.followCompanyName}
                onRegistered={this.selectCreatedCompany}
              />
            </div>
            {task === "choose" && (
              <CompanyList
                chosenCompany={chosenCompany}
                onChoose={this.chooseCompany}
                onConfirm={this.selectChosenCompany}
                onRegister={this.openForm}
              />
            )}
          </>
        )}
      </SimulationPage>
    );
  }
}
