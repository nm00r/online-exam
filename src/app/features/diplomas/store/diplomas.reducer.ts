import { createFeature, createReducer, on } from '@ngrx/store';
import { Diploma, PaginationMetadata } from '../../../core/models/diploma.model';
import { DiplomasActions } from './diplomas.actions';

export interface DiplomasState {
  items: Diploma[];
  selectedDiploma: Diploma | null;
  metadata: PaginationMetadata;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: DiplomasState = {
  items: [],
  selectedDiploma: null,
  metadata: {
    page: 1,
    limit: 6,
    total: 0,
    totalPages: 1,
  },
  loading: false,
  saving: false,
  error: null,
};

export const diplomasFeature = createFeature({
  name: 'diplomas',
  reducer: createReducer(
    initialState,

    on(DiplomasActions.clearError, (state) => ({
      ...state,
      error: null,
    })),

    on(DiplomasActions.loadDiplomas, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(DiplomasActions.loadDiplomasSuccess, (state, { data, metadata, append }) => ({
      ...state,
      loading: false,
      items: append ? [...state.items, ...data] : data,
      metadata,
      error: null,
    })),
    on(DiplomasActions.loadDiplomasFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(DiplomasActions.loadDiploma, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(DiplomasActions.loadDiplomaSuccess, (state, { diploma }) => ({
      ...state,
      loading: false,
      selectedDiploma: diploma,
      error: null,
    })),
    on(DiplomasActions.loadDiplomaFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(
      DiplomasActions.createDiploma,
      DiplomasActions.updateDiploma,
      DiplomasActions.deleteDiploma,
      (state) => ({
        ...state,
        saving: true,
        error: null,
      })
    ),
    on(DiplomasActions.createDiplomaSuccess, (state, { diploma }) => ({
      ...state,
      saving: false,
      items: [diploma, ...state.items],
      metadata: {
        ...state.metadata,
        total: state.metadata.total + 1,
      },
      error: null,
    })),
    on(DiplomasActions.updateDiplomaSuccess, (state, { diploma }) => ({
      ...state,
      saving: false,
      items: state.items.map((item) => (item.id === diploma.id ? diploma : item)),
      selectedDiploma:
        state.selectedDiploma?.id === diploma.id ? diploma : state.selectedDiploma,
      error: null,
    })),
    on(DiplomasActions.deleteDiplomaSuccess, (state, { id }) => ({
      ...state,
      saving: false,
      items: state.items.filter((item) => item.id !== id),
      metadata: {
        ...state.metadata,
        total: Math.max(0, state.metadata.total - 1),
      },
      error: null,
    })),
    on(
      DiplomasActions.createDiplomaFailure,
      DiplomasActions.updateDiplomaFailure,
      DiplomasActions.deleteDiplomaFailure,
      (state, { error }) => ({
        ...state,
        saving: false,
        error,
      })
    )
  ),
});
