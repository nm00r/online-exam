import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  Diploma,
  DiplomaPayload,
  DiplomaQueryParams,
  PaginationMetadata,
} from '../../../core/models/diploma.model';

export const DiplomasActions = createActionGroup({
  source: 'Diplomas',
  events: {
    'Load Diplomas': props<{ query?: DiplomaQueryParams; append?: boolean }>(),
    'Load Diplomas Success': props<{
      data: Diploma[];
      metadata: PaginationMetadata;
      append?: boolean;
    }>(),
    'Load Diplomas Failure': props<{ error: string }>(),

    'Load Diploma': props<{ id: string }>(),
    'Load Diploma Success': props<{ diploma: Diploma }>(),
    'Load Diploma Failure': props<{ error: string }>(),

    'Create Diploma': props<{ payload: DiplomaPayload }>(),
    'Create Diploma Success': props<{ diploma: Diploma }>(),
    'Create Diploma Failure': props<{ error: string }>(),

    'Update Diploma': props<{ id: string; payload: DiplomaPayload }>(),
    'Update Diploma Success': props<{ diploma: Diploma }>(),
    'Update Diploma Failure': props<{ error: string }>(),

    'Delete Diploma': props<{ id: string }>(),
    'Delete Diploma Success': props<{ id: string }>(),
    'Delete Diploma Failure': props<{ error: string }>(),

    'Clear Error': emptyProps(),
  },
});
