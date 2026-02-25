import React, { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    // component stack trace provided by React
    componentStack?: string;
}

class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null
        };
    }

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        // log full details so devtools console shows where the loop originated
        console.error("Uncaught error:", error);
        if (errorInfo?.componentStack) {
            console.error("Component stack:", errorInfo.componentStack);
            this.setState({ componentStack: errorInfo.componentStack });
        }
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-[#0f172a] text-white flex flex-col items-center justify-center p-8 text-center">
                    <h1 className="text-4xl font-bold text-red-500 mb-4">Something went wrong.</h1>
                    <p className="text-slate-400 mb-4 max-w-lg">
                        {this.state.error?.message}
                    </p>
                    {this.state.error && (
                        <pre className="text-xs text-red-300 overflow-auto max-h-40 bg-[#1e293b] p-2 rounded">
                            {this.state.error.stack}
                        </pre>
                    )}
                    {this.state.error && (
                        <pre className="text-xs text-slate-500 overflow-auto max-h-40 bg-[#0f172a] p-2 rounded mt-2">
                            {/* show component stack if available */}
                            {(this.state as any).componentStack || ''}
                        </pre>
                    )}
                    <p className="text-xs text-slate-500 mb-8">
                        Check the browser console for details.
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-2 bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
                    >
                        Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
