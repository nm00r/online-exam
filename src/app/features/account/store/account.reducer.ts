import { createFeature, createReducer, on } from '@ngrx/store';
import { AccountActions } from './account.actions';

export interface AccountState {
  loading: boolean;
  savingProfile: boolean;
  changingPassword: boolean;
  requestingEmail: boolean;
  confirmingEmail: boolean;
  deletingAccount: boolean;
  error: string | null;
  passwordError: string | null;
  emailError: string | null;
  deleteError: string | null;
  emailModalOpen: boolean;
  emailStep: 0 | 1;
  pendingNewEmail: string;
  deleteModalOpen: boolean;
  toastMessage: string | null;
  passwordUpdatedCount: number;
}

const initialState: AccountState = {
  loading: false,
  savingProfile: false,
  changingPassword: false,
  requestingEmail: false,
  confirmingEmail: false,
  deletingAccount: false,
  error: null,
  passwordError: null,
  emailError: null,
  deleteError: null,
  emailModalOpen: false,
  emailStep: 0,
  pendingNewEmail: '',
  deleteModalOpen: false,
  toastMessage: null,
  passwordUpdatedCount: 0,
};

export const accountFeature = createFeature({
  name: 'account',
  reducer: createReducer(
    initialState,

    on(AccountActions.loadProfile, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(AccountActions.loadProfileSuccess, (state) => ({
      ...state,
      loading: false,
      error: null,
    })),
    on(AccountActions.loadProfileFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(AccountActions.updateProfile, (state) => ({
      ...state,
      savingProfile: true,
      error: null,
    })),
    on(AccountActions.updateProfileSuccess, (state) => ({
      ...state,
      savingProfile: false,
      error: null,
      toastMessage: 'Your profile has been updated.',
    })),
    on(AccountActions.updateProfileFailure, (state, { error }) => ({
      ...state,
      savingProfile: false,
      error,
    })),

    on(AccountActions.changePassword, (state) => ({
      ...state,
      changingPassword: true,
      passwordError: null,
    })),
    on(AccountActions.changePasswordSuccess, (state) => ({
      ...state,
      changingPassword: false,
      passwordError: null,
      toastMessage: 'Your password has been updated.',
      passwordUpdatedCount: state.passwordUpdatedCount + 1,
    })),
    on(AccountActions.changePasswordFailure, (state, { error }) => ({
      ...state,
      changingPassword: false,
      passwordError: error,
    })),

    on(AccountActions.openEmailModal, (state) => ({
      ...state,
      emailModalOpen: true,
      emailStep: 0 as const,
      emailError: null,
    })),
    on(AccountActions.closeEmailModal, (state) => ({
      ...state,
      emailModalOpen: false,
      emailStep: 0 as const,
      pendingNewEmail: '',
      emailError: null,
    })),
    on(AccountActions.setEmailStep, (state, { step }) => ({
      ...state,
      emailStep: step,
      emailError: null,
    })),

    on(AccountActions.requestEmailChange, (state) => ({
      ...state,
      requestingEmail: true,
      emailError: null,
    })),
    on(AccountActions.requestEmailChangeSuccess, (state, { newEmail }) => ({
      ...state,
      requestingEmail: false,
      emailStep: 1 as const,
      pendingNewEmail: newEmail,
      emailError: null,
    })),
    on(AccountActions.requestEmailChangeFailure, (state, { error }) => ({
      ...state,
      requestingEmail: false,
      emailError: error,
    })),

    on(AccountActions.confirmEmailChange, (state) => ({
      ...state,
      confirmingEmail: true,
      emailError: null,
    })),
    on(AccountActions.confirmEmailChangeSuccess, (state) => ({
      ...state,
      confirmingEmail: false,
      emailModalOpen: false,
      emailStep: 0 as const,
      pendingNewEmail: '',
      emailError: null,
      toastMessage: 'Your email has been updated.',
    })),
    on(AccountActions.confirmEmailChangeFailure, (state, { error }) => ({
      ...state,
      confirmingEmail: false,
      emailError: error,
    })),

    on(AccountActions.openDeleteModal, (state) => ({
      ...state,
      deleteModalOpen: true,
      deleteError: null,
    })),
    on(AccountActions.closeDeleteModal, (state) => ({
      ...state,
      deleteModalOpen: false,
      deleteError: null,
    })),

    on(AccountActions.deleteAccount, (state) => ({
      ...state,
      deletingAccount: true,
      deleteError: null,
    })),
    on(AccountActions.deleteAccountSuccess, () => initialState),
    on(AccountActions.deleteAccountFailure, (state, { error }) => ({
      ...state,
      deletingAccount: false,
      deleteError: error,
    })),

    on(AccountActions.clearErrors, (state) => ({
      ...state,
      error: null,
      passwordError: null,
      emailError: null,
      deleteError: null,
    })),
    on(AccountActions.clearToast, (state) => ({
      ...state,
      toastMessage: null,
    }))
  ),
});
