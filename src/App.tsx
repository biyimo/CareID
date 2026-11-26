import { Header } from './components/Header';
import { Foot } from './components/ui';
import { useRoute } from './router';
import Audit from './screens/Audit';
import Enrol from './screens/Enrol';
import File from './screens/File';
import Patient from './screens/Patient';
import Request from './screens/Request';
import { StoreProvider } from './state/store';
import { ThemeProvider } from './theme/theme';

const SCREENS = { enrol: Enrol, request: Request, file: File, patient: Patient, audit: Audit };

function Shell() {
  const route = useRoute();
  const Screen = SCREENS[route];
  return (
    <>
      <Header route={route} />
      <main>
        <Screen key={route} />
        <Foot />
      </main>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </ThemeProvider>
  );
}
