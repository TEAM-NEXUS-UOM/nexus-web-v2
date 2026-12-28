import AppRoutes from "./routes/AppRoutes";
import AppSplash from "./shared/components/AppSplash";

function App() {
  return (
    <AppSplash>
      <AppRoutes />
    </AppSplash>
  );
}

export default App;
