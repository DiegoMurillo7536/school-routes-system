import { CompaniesApi, type ListedCompany } from "./CompaniesApi";
import CompanyCard from "./CompanyCard";
import LocalizedComponent from "./LocalizedComponent";
import PrimaryButton from "./PrimaryButton";

/** The state of CompanyList: the companies the server sent, or undefined until they arrive. */
interface CompanyListState {
  companies?: ListedCompany[];
}

/** The newest registered companies, to choose one of them. It asks the server for them each time it is put on the page. */
export default class CompanyList extends LocalizedComponent<
  object,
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
            <CompanyCard key={company.id} company={company} />
          ))}
        </fieldset>
        <PrimaryButton type="button">{this.copy.demoUseCompany}</PrimaryButton>
      </div>
    );
  }
}
