import { createRef } from "react";
import BusRegistration from "@/routes/demo/components/BusRegistration";
import {
  type ListedCompany,
  type RegisteredCompany,
} from "@/routes/demo/services/CompaniesApi";
import CompanyBusIllustration from "@/routes/demo/components/CompanyBusIllustration";
import CompanyForm from "@/routes/demo/components/CompanyForm";
import CompanyList from "@/routes/demo/components/CompanyList";
import CompanyTaskSwitch from "@/routes/demo/components/CompanyTaskSwitch";
import SimulationPage from "@/routes/demo/components/SimulationPage";
import { CompanyTaskOptions } from "@/routes/demo/constants";
import { type CompanyTask } from "@/shared/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** The state of CompanySimulation: the task the visitor is on, the company name in the form, the company chosen in the list, or undefined while none is, and the company selected for the demo, or undefined until one is registered or confirmed in the list. */
interface CompanySimulationState {
  task: CompanyTask;
  typedCompanyName: string;
  chosenCompany?: ListedCompany;
  selectedCompany?: RegisteredCompany;
}

/** The simulation of a route company: the page of a simulation with the switch between registering a fake route company and choosing an existing one, and the form or the list for it, beside a bus with the company name painted on it. Once a company is selected, the page to register a bus of that company replaces it. */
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

  /** Select the company just registered or confirmed in the list, which opens the page to register its bus. */
  private readonly selectCompany = (selectedCompany: RegisteredCompany) => {
    this.setState({ selectedCompany });
  };

  /** Return the company name to paint on the bus: the typed name while registering and the chosen company's in the list. It is empty when there is none, so that the bus shows the default name. */
  private get busCompanyName() {
    const { chosenCompany, task, typedCompanyName } = this.state;
    return task === "register" ? typedCompanyName : (chosenCompany?.name ?? "");
  }

  /** Render the page of the simulation with the switch and the form or the list of companies, and with the bus as its drawing, or the page to register a bus once a company is selected. The form is only hidden while the visitor is on the other task, so that it keeps what they typed. The list is only on the page while its task is open, so that it loads again each time. */
  render() {
    const { chosenCompany, selectedCompany, task } = this.state;
    if (selectedCompany) {
      return <BusRegistration company={selectedCompany} />;
    }
    return (
      <SimulationPage
        heading={this.copy.demoHeading}
        drawing={<CompanyBusIllustration companyName={this.busCompanyName} />}
      >
        <CompanyTaskSwitch task={task} onTaskChange={this.changeTask} />
        <div hidden={task !== "register"}>
          <CompanyForm
            ref={this.companyForm}
            onCompanyNameChange={this.followCompanyName}
            onRegistered={this.selectCompany}
          />
        </div>
        {task === "choose" && (
          <CompanyList
            chosenCompany={chosenCompany}
            onChoose={this.chooseCompany}
            onConfirm={this.selectCompany}
            onRegister={this.openForm}
          />
        )}
      </SimulationPage>
    );
  }
}
