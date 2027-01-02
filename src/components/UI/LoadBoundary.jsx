import { Component, Suspense } from "react";

import { reportDiagnostic } from "../../services/diagnosticReporter";
import Error from "../Error/Error";
import { PagePending } from "./PageLoading";

// A tab left open across deployments can request a chunk that no longer exists.
// Keep navigation usable and only reload the page on an explicit retry.
export default class LoadBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    reportDiagnostic("render_error");
  }

  render() {
    if (this.state.failed)
      return <Error onClickHandler={() => window.location.reload()} />;
    return (
      <Suspense fallback={this.props.placeholder ?? <PagePending />}>
        {this.props.children}
      </Suspense>
    );
  }
}
