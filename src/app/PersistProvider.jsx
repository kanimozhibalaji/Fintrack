import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

import { store, persistor } from "./store";

function PersistProvider({ children }) {
  return (
    <Provider store={store}>
      <PersistGate loading={<div>Loading FinTrack...</div>} persistor={persistor}>
        {children}
      </PersistGate>
    </Provider>
  );
}

export default PersistProvider;