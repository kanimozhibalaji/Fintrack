
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import authService from "../../Services/authService";

const initialState = {
  name: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  location: "",
  profileImage: "",
  loading: false,
  error: null,
};

// Save profile details to PostgreSQL
export const saveProfile = createAsyncThunk(
  "profile/saveProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await authService.updateProfile(profileData);
      const user = response.user;

      return {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        dateOfBirth: user.date_of_birth || "",
        location: user.location || "",
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to update profile"
      );
    }
  }
);

const profileSlice = createSlice({
  name: "profile",
  initialState,

  reducers: {
    updateProfile: (state, action) => {
      return {
        ...state,
        ...action.payload,
      };
    },

    updateProfileImage: (state, action) => {
      state.profileImage = action.payload;
    },

    resetProfile: () => initialState,

    clearProfileError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(saveProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveProfile.fulfilled, (state, action) => {
        state.loading = false;
        Object.assign(state, action.payload);
      })
      .addCase(saveProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  updateProfile,
  updateProfileImage,
  resetProfile,
  clearProfileError,
} = profileSlice.actions;

export default profileSlice.reducer;
