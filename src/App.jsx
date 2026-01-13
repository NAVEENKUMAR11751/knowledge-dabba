import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppRoutes } from './routes';
import './styles/global.scss';
import CustomCursor from './components/CustomCursor';

function AppContent() {
  const { theme } = useApp();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // AppRoutes now handles the Routing AND the Auth Guarding internally

  return (
    <>
      <CustomCursor />
      <ErrorBoundary>
        <AppRoutes />
      </ErrorBoundary>
    </>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', color: '#ef4444', fontFamily: 'monospace', background: '#fff' }}>
          <h1>💥 Something went wrong</h1>
          <pre style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', overflow: 'auto' }}>
            {this.state.error && this.state.error.toString()}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
