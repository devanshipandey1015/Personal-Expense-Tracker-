import { ExpenseProvider } from './context/ExpenseContext';
import { ThemeProvider } from './context/ThemeContext';
import { Dashboard } from './pages/Dashboard';

function App() {
  return (
    <ThemeProvider>
      <ExpenseProvider>
        <Dashboard />
      </ExpenseProvider>
    </ThemeProvider>
  );
}

export default App;
