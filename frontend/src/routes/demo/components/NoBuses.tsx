import PrimaryButton from "@/routes/demo/components/PrimaryButton";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the panel needs: the name of the company and what to do when the visitor wants to register a bus. */
interface NoBusesProps {
  companyName: string;
  onRegister: () => void;
}

/** Panel shown instead of the list while the company has no buses, which offers to register one. */
export default class NoBuses extends LocalizedComponent<NoBusesProps> {
  /** Render the heading and the button, which is only as wide as its label needs. */
  render() {
    const { companyName, onRegister } = this.props;
    const { busNoneYet, busRegister } = this.copy;
    return (
      <div className="mt-6 rounded-card bg-brand-50 p-7">
        <h2 className="text-xl font-semibold wrap-anywhere text-brand-950">
          {busNoneYet(companyName)}
        </h2>
        <div className="mt-5 w-fit">
          <PrimaryButton type="button" onClick={onRegister}>
            {busRegister}
          </PrimaryButton>
        </div>
      </div>
    );
  }
}
