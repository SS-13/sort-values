import { StoreProvider } from './store';
import { ValueSorter } from './components/ValueSorter';

function App() {
  return (
    <StoreProvider>
      <ValueSorter />
    </StoreProvider>
  );
}

export default App;
