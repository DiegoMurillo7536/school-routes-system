import EmptyListPanel from "@/routes/demo/components/EmptyListPanel";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the panel needs: the name of the company and what to do when the visitor wants to register a bus. */
interface NoBusesProps {
  companyName: string;
  onRegister: () => void;
}

/** Panel shown instead of the list while the company has no buses, which offers to register one. */
export default class NoBuses extends LocalizedComponent<NoBusesProps> {
  /** Render the panel with the name of the company. */
  render() {
    const { companyName, onRegister } = this.props;
    const { busNoneYet, busRegister } = this.copy;
    return (
      <EmptyListPanel
        heading={busNoneYet(companyName)}
        registerLabel={busRegister}
        onRegister={onRegister}
      />
    );
  }
}
