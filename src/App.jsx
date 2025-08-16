import React from "react";
import Routes from "./Routes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"; // <-- yaha se dono import karo

function App() {
  const queryClient = new QueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <Routes />
    </QueryClientProvider>
  );
}

export default App;
