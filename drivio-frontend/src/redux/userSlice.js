import { createSlice } from "@reduxjs/toolkit";

// Define the initial state using that type
const initialState = {
  userData: null,
};

export const userSlice = createSlice({
  name: "user",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setUserData: (state, action) => {
      state.userData = action.payload;
    },
  },
});

export const { setUserData } = userSlice.actions;

// Other code such as selectors can use the imported `RootState` type

export default userSlice.reducer;
