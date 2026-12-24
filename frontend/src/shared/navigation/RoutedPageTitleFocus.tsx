import { useLocation } from "react-router";
import PageTitleFocus from "@/shared/navigation/PageTitleFocus";

/** Gives PageTitleFocus the path of the open page. It is a function because the router's public way to read the location is a hook, which a class cannot use. */
export default function RoutedPageTitleFocus() {
  const { pathname } = useLocation();
  return <PageTitleFocus pathname={pathname} />;
}
