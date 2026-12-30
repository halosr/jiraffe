import { combineReducers } from '@reduxjs/toolkit';
import pageReducer from '@/store/reducers/page.reducer';
import loginReducer from '@/store/reducers/login.reducer';
import { profileReducer } from './profile.reducer';

const rootReducer = combineReducers({
  page: pageReducer,
  login: loginReducer,
  profile: profileReducer
});

export default rootReducer;
