import { Component, type ReactNode } from "react";

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error("UI error:", error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-serif text-3xl">Something went wrong</h1>
        <p className="text-muted-foreground">The page hit an unexpected problem. Reloading usually fixes it. If it keeps happening, email chefgurvinder99@gmail.com.</p>
        <button onClick={() => window.location.reload()} className="bg-primary px-6 py-3 text-primary-foreground">Reload the page</button>
      </div>
    );
  }
}
