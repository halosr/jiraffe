import { configureStore } from '@reduxjs/toolkit';
import rootReducer from '@/store/reducers/index';

function createStore(initialState: Partial<ReturnType<typeof rootReducer>> = {}) {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
    preloadedState: initialState,
  });
}

export type RootState = ReturnType<ReturnType<typeof createStore>["getState"]>;
export type AppDispatch = ReturnType<typeof createStore>["dispatch"];

export default createStore;