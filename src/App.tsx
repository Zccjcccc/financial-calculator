import { useState } from 'react';
import { Layout } from './components/Layout';
import { Sidebar, type CalcPage } from './components/Sidebar';
import { LoanPage } from './calculators/loan/LoanPage';
import { InvestPage } from './calculators/invest/InvestPage';
import { SavingsPage } from './calculators/savings/SavingsPage';
import { TaxPage } from './calculators/tax/TaxPage';
import { HistoryPanel } from './history/HistoryPanel';

function App() {
  const [activePage, setActivePage] = useState<CalcPage>('loan');

  const renderPage = () => {
    switch (activePage) {
      case 'loan': return <LoanPage />;
      case 'invest': return <InvestPage />;
      case 'savings': return <SavingsPage />;
      case 'tax': return <TaxPage />;
      case 'history': return <HistoryPanel />;
    }
  };

  return (
    <Layout sidebar={<Sidebar activePage={activePage} onNavigate={setActivePage} />}>
      {renderPage()}
    </Layout>
  );
}

export default App;
