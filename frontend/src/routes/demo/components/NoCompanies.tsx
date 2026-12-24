import LocalizedComponent from "@/shared/language/LocalizedComponent";
import PrimaryButton from "@/routes/demo/components/PrimaryButton";

/** What the panel needs: what to do when the visitor wants to register a company. */
interface NoCompaniesProps {
  onRegister: () => void;
}

/** Panel shown instead of the list while no company is registered, which offers to register the first one. */
export default class NoCompanies extends LocalizedComponent<NoCompaniesProps> {
  /** Render the heading, the text and the button, which is only as wide as its label needs. */
  render() {
    const { demoNoCompaniesHeading, demoNoCompaniesText, demoRegisterFirst } =
      this.copy;
    return (
      <div className="mt-6 rounded-[18px] bg-persian-blue-50 p-7">
        <h2 className="text-xl font-semibold text-persian-blue-950">
          {demoNoCompaniesHeading}
        </h2>
        <p className="mt-2 text-base text-slate-700">{demoNoCompaniesText}</p>
        <div className="mt-5 w-fit">
          <PrimaryButton type="button" onClick={this.props.onRegister}>
            {demoRegisterFirst}
          </PrimaryButton>
        </div>
      </div>
    );
  }
}
