import { CompaniesApi, type ListedCompany } from "./CompaniesApi";
import CompanyCard from "./CompanyCard";
import LocalizedComponent from "./LocalizedComponent";
import PrimaryButton from "./PrimaryButton";

/** What the list needs: the chosen company, or undefined while none is, and whom to tell when the visitor chooses one and when they confirm the choice. */
interface CompanyListProps {
  chosenCompany?: ListedCompany;
  onChoose: (company: ListedCompany) => void;
  onConfirm: () => void;
}

/** The state of CompanyList: the companies the server sent, or undefined until they arrive. */
interface CompanyListState {
  companies?: ListedCompany[];
}

/** The newest registered companies, to choose one of them. It asks the server for them each time it is put on the page. */
export default class CompanyList extends LocalizedComponent<
  CompanyListProps,
  CompanyListState
> {
  state: CompanyListState = {};

  /** Load the companies as soon as the list is on the page. */
  async componentDidMount() {
    const result = await CompaniesApi.listNewest();
    if (result.status === "loaded") {
      this.setState({ companies: result.companies });
    }
  }

  /** Render a card per company in the server's order and the button to use the chosen one, or nothing until the companies arrive. */
  render() {
    const { chosenCompany, onChoose, onConfirm } = this.props;
    const { companies } = this.state;
    if (!companies) {
      return null;
    }
    return (
      <div className="mt-6 flex flex-col gap-6">
        <fieldset className="flex min-w-0 flex-col gap-2.5">
          <legend className="mb-3 font-display text-[17px] font-semibold text-persian-blue-950">
            {this.copy.demoCompanyListName}
          </legend>
          {companies.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              chosen={company.id === chosenCompany?.id}
              onChoose={onChoose}
            />
          ))}
        </fieldset>
        <PrimaryButton type="button" onClick={onConfirm}>
          {this.copy.demoUseCompany}
        </PrimaryButton>
      </div>
    );
  }
}
